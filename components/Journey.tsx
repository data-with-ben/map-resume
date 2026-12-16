"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Map as MapLibreMap, type GeoJSONSource, type Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Feature, FeatureCollection } from "geojson";
import Link from "next/link";
import { cardPadding, fly, globeZoom, prefersStill } from "@/lib/camera";
import { mapStyle } from "@/lib/map-style";
import { person } from "@/lib/resume";
import {
  cities, NEW_YORK_BOUNDS, pointOnRoute, routeBetween, routes, stops, wrapLng,
  type Route, type SceneId,
} from "@/lib/stops";
import { AlbanyScene, Cloud, Plane, SeoulScene, Sun, WorcesterScene } from "./Art";
import { CityCard } from "./CityCard";
import { Dispensaries } from "./Dispensaries";
import { MapMarker } from "./MapMarker";

const scenes: Record<SceneId, () => React.ReactNode> = {
  worcester: WorcesterScene,
  seoul: SeoulScene,
  albany: AlbanyScene,
  ocm: AlbanyScene,
};
const sceneIds = Object.keys(cities) as SceneId[];

const START_LAT = 28;

const nothing: FeatureCollection = { type: "FeatureCollection", features: [] };

function trail(route: Route, until: number): Feature {
  const steps = Math.max(2, Math.ceil(until * 120));
  const coordinates = Array.from({ length: steps + 1 }, (_, i) => pointOnRoute(route, (i / steps) * until));
  return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } };
}

export function Journey() {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [mapFailed, setMapFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [moving, setMoving] = useState(false);
  const [route, setRoute] = useState<Route | null>(null);
  const trip = useRef<AbortController | null>(null);
  const plane = useRef<Marker | null>(null);
  const card = useRef<HTMLDivElement>(null);

  const stop = stops[index]!;
  const next = stops[index + 1];

  // Create the map once.
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const padding = cardPadding("start");
    let created: MapLibreMap;
    try {
      created = new MapLibreMap({
        container: root,
        style: mapStyle,
        center: [-100, START_LAT],
        zoom: globeZoom(START_LAT, 0.92, padding),
        minZoom: 0.2,
        maxZoom: 16,
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: { compact: true },
      });
    } catch {
      // No WebGL. The cards still work without a map behind them.
      setMapFailed(true);
      return;
    }
    created.setPadding(padding);
    created.touchZoomRotate.disableRotation();

    // Scenes shrink with distance so they never cover the globe.
    const scale = () => {
      const s = Math.min(1, Math.max(0.2, (created.getZoom() - 1.5) / 4));
      root.style.setProperty("--scene-scale", s.toFixed(3));
    };
    created.on("zoom", scale);
    scale();

    created.on("load", () => {
      for (const id of ["outbound", "homeward"] as const) {
        created.addSource(id, { type: "geojson", data: nothing });
        created.addLayer({
          id, type: "line", source: id,
          layout: { "line-cap": "round" },
          paint: { "line-color": "#f0503c", "line-width": 4, "line-dasharray": [0.1, 2.2] },
        });
      }
      setMap(created);
    });
    return () => {
      trip.current?.abort();
      setMap(null);
      created.remove();
    };
  }, []);

  // The globe turns slowly until the trip starts.
  useEffect(() => {
    if (!map || index !== 0 || moving || prefersStill()) return;
    let raf = 0;
    let last = performance.now();
    const turn = (now: number) => {
      const { lng, lat } = map.getCenter();
      if (!map.isMoving()) map.jumpTo({ center: [wrapLng(lng - (now - last) * 0.006), lat] });
      last = now;
      raf = requestAnimationFrame(turn);
    };
    raf = requestAnimationFrame(turn);
    return () => cancelAnimationFrame(raf);
  }, [map, index, moving]);

  const settle = useCallback((target: number, duration: number) => {
    const to = stops[target];
    if (!map || !to) return;
    if (to.id === "start") {
      const padding = cardPadding("start");
      map.easeTo({ center: [-100, START_LAT], zoom: globeZoom(START_LAT, 0.92, padding), padding, duration });
    } else if (to.id === "newyork") {
      // fitBounds adds its padding to the map's own, so clear that first.
      map.setPadding({ left: 0, right: 0, top: 0, bottom: 0 });
      map.fitBounds(NEW_YORK_BOUNDS, { padding: cardPadding("newyork"), duration });
    } else {
      const city = cities[to.id];
      map.flyTo({ center: city.center, zoom: city.zoom, padding: cardPadding("city"), duration });
    }
  }, [map]);

  const drawTrails = useCallback((target: number) => {
    const set = (id: keyof typeof routes, on: boolean) =>
      map?.getSource<GeoJSONSource>(id)?.setData(on ? trail(routes[id], 1) : nothing);
    // The finale is about the dispensaries, so the trails clear out of the way.
    const finale = stops[target]?.id === "newyork";
    set("outbound", target >= 2 && !finale);
    set("homeward", target >= 3 && !finale);
  }, [map]);

  const go = useCallback(async (target: number) => {
    const from = stops[index];
    const to = stops[target];
    if (!from || !to || target === index) return;
    trip.current?.abort();
    const controller = new AbortController();
    trip.current = controller;
    setIndex(target);
    if (!map) return;
    map.stop();

    const still = prefersStill();
    const flight = moving || still ? null : routeBetween(from.id, to.id);
    if (flight) {
      const id = flight === routes.outbound ? "outbound" : "homeward";
      setMoving(true);
      setRoute(flight);
      const arrived = await fly(map, flight, cities[to.id as SceneId], (at, tilt, t) => {
        plane.current?.setLngLat([wrapLng(at[0]), at[1]]);
        plane.current?.getElement().style.setProperty("--tilt", `${-tilt}deg`);
        map.getSource<GeoJSONSource>(id)?.setData(trail(flight, Math.max(0.001, t)));
      }, controller.signal);
      if (!arrived) return;
      setRoute(null);
      setMoving(false);
      return;
    }

    setRoute(null);
    drawTrails(target);
    if (still) {
      settle(target, 0);
      setMoving(false);
      return;
    }
    setMoving(true);
    settle(target, 2200);
    map.once("moveend", () => {
      if (!controller.signal.aborted) setMoving(false);
    });
  }, [drawTrails, index, map, moving, settle]);

  const skip = useCallback(() => {
    trip.current?.abort();
    map?.stop();
    drawTrails(index);
    settle(index, 0);
    setRoute(null);
    setMoving(false);
  }, [drawTrails, index, map, settle]);

  // Arrow keys move between stops, unless the visitor is panning or typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest("input, select, .maplibregl-map")) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight" && index < stops.length - 1) void go(index + 1);
      if (e.key === "ArrowLeft" && index > 0) void go(index - 1);
      if (e.key === "Escape" && moving) skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, moving, skip]);

  // Keep the current stop framed when the window changes size.
  useEffect(() => {
    if (!map || moving) return;
    const onResize = () => settle(index, 0);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [index, map, moving, settle]);

  // Move focus to each new card so keyboard and screen reader users follow along.
  const started = useRef(false);
  useEffect(() => {
    if (index !== 0) started.current = true;
    if (!moving && started.current) card.current?.focus({ preventScroll: true });
  }, [index, moving]);

  return (
    <main className="journey">
      <div className="sky" aria-hidden="true">
        <Sun />
        <Cloud className="c1" />
        <Cloud className="c2" />
        <Cloud className="c3" />
      </div>
      <div ref={container} className="map" />

      {map && sceneIds.map((id) => {
        const city = cities[id];
        const Scene = scenes[id];
        if (stop.id === id && !moving) {
          return (
            <MapMarker key={`${id}-scene`} map={map} at={city.center} className="scene-marker">
              <div className="scene"><div className="pop"><Scene /></div></div>
            </MapMarker>
          );
        }
        // OCM shares Albany's spot, so it doesn't need a second pin.
        if (id === "ocm" || stop.id === "newyork" || stop.id === "ocm") return null;
        return (
          <MapMarker key={`${id}-pin`} map={map} at={city.center} anchor="center">
            <button className="pin" aria-label={`Go to ${city.label}`} onClick={() => void go(stops.indexOf(city))} />
          </MapMarker>
        );
      })}

      {map && route && (
        <MapMarker
          map={map}
          at={[wrapLng(route.from[0]), route.from[1]]}
          anchor="center"
          className="plane-marker"
          onMarker={(m) => { plane.current = m; }}
        >
          <div className={route.to[0] < route.from[0] ? "plane west" : "plane"}><Plane /></div>
        </MapMarker>
      )}

      <header className="top">
        {index > 0 ? <span className="wordmark">Ben Sadick</span> : <span />}
        <nav aria-label="Contact">
          <Link href="/resume">Résumé</Link>
          <a href={`https://${person.linkedin}`}>LinkedIn</a>
          <a href={`mailto:${person.email}`}>Email</a>
        </nav>
      </header>

      {stop.id === "start" && (
        <section className="intro" ref={card} tabIndex={-1}>
          <h1>Ben Sadick, mapped</h1>
          <p>
            A résumé you can fly through. It goes from Worcester to Seoul to Albany, where I spent about two and
            a half years supporting New York&rsquo;s Office of Cannabis Management.
          </p>
          <div className="actions">
            <button className="primary" onClick={() => void go(1)}>{stops[1]!.cta}</button>
            <Link href="/resume" className="quiet">Just the résumé</Link>
          </div>
          {mapFailed && <p className="note">Your browser couldn&rsquo;t draw the map, but the stops still work.</p>}
        </section>
      )}

      {stop.id in cities && !moving && (
        <div className="card" ref={card} tabIndex={-1} key={stop.id}>
          <CityCard city={cities[stop.id as SceneId]} />
          {next && <button className="primary" onClick={() => void go(index + 1)}>{next.cta}</button>}
        </div>
      )}

      {stop.id === "newyork" && !moving && (
        <div className="card" ref={card} tabIndex={-1}><Dispensaries map={map} /></div>
      )}

      {route && (
        <div className="in-flight" role="status">
          <span>Next stop, {stop.label}</span>
          <button onClick={skip}>Skip flight</button>
        </div>
      )}

      {index > 0 && (
        <nav className="itinerary" aria-label="Stops">
          <ol>
            {stops.map((s, i) => (
              <li key={s.id} data-done={i < index}>
                <button aria-current={i === index ? "step" : undefined} onClick={() => void go(i)}>{s.label}</button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </main>
  );
}
