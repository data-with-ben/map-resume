"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapLibreMap, MapLayerMouseEvent } from "maplibre-gl";
import {
  hoursOn, isOpen, monthIndex, monthName, newYorkTime, OCM_FROM, OCM_TO,
  type Dispensary, type DispensaryFile,
} from "@/lib/dispensaries";
import { prefersStill } from "@/lib/camera";
import { MapMarker } from "./MapMarker";

const LAYER = "dispensaries";
const PLAY_MS = 7000;

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

export function Dispensaries({ map }: { map: MapLibreMap | null }) {
  const [file, setFile] = useState<DispensaryFile | null>(null);
  const [failed, setFailed] = useState(false);
  const [month, setMonth] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [openNow, setOpenNow] = useState(false);
  const [selected, setSelected] = useState<Dispensary | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/data/dispensaries.json", { signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<DispensaryFile>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        setFile(data);
        if (prefersStill()) setMonth(monthIndex(data.fetched));
        else setPlaying(true);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  const lastMonth = file ? monthIndex(file.fetched) : 0;

  // Replay the openings month by month.
  useEffect(() => {
    if (!playing) return;
    if (month >= lastMonth) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setMonth(month + 1), PLAY_MS / (lastMonth + 1));
    return () => clearTimeout(timer);
  }, [playing, month, lastMonth]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = newYorkTime(new Date());
    return (file?.shops ?? []).filter((s) =>
      (!region || s.region === region) &&
      (!openNow || isOpen(s, now)) &&
      (!q || `${s.name} ${s.city}`.toLowerCase().includes(q)));
  }, [file, query, region, openNow]);

  const regions = useMemo(() => [...new Set(file?.shops.map((s) => s.region))].sort(), [file]);

  const perMonth = useMemo(() => {
    const counts = new Array<number>(lastMonth + 1).fill(0);
    for (const s of matches) {
      const m = monthIndex(s.opened);
      counts[m] = (counts[m] ?? 0) + 1;
    }
    return counts;
  }, [matches, lastMonth]);

  const shown = sum(perMonth.slice(0, month + 1));
  const duringOcm = sum(perMonth.slice(OCM_FROM, OCM_TO + 1));
  const tallest = Math.max(1, ...perMonth);

  // Draw the shops. One source; the month slider only changes a filter.
  const byId = useRef(new Map<string, Dispensary>());
  useEffect(() => {
    if (!map) return;
    map.addSource(LAYER, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({
      id: LAYER, type: "circle", source: LAYER,
      paint: {
        "circle-color": "#12875a",
        "circle-stroke-color": "#ffffff",
        "circle-stroke-width": 1.5,
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 5, 4, 10, 7, 14, 11],
      },
    }, "city-names"); // under the labels, so towns stay readable
    const click = (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties.id as string | undefined;
      setSelected((id && byId.current.get(id)) || null);
    };
    const enter = () => { map.getCanvas().style.cursor = "pointer"; };
    const leave = () => { map.getCanvas().style.cursor = ""; };
    map.on("click", LAYER, click);
    map.on("mouseenter", LAYER, enter);
    map.on("mouseleave", LAYER, leave);
    return () => {
      leave();
      map.off("click", LAYER, click);
      map.off("mouseenter", LAYER, enter);
      map.off("mouseleave", LAYER, leave);
      // The style is already gone if the whole page is unmounting.
      if (map.style && map.getLayer(LAYER)) {
        map.removeLayer(LAYER);
        map.removeSource(LAYER);
      }
    };
  }, [map]);

  useEffect(() => {
    byId.current = new Map(matches.map((s) => [s.id, s]));
    map?.getSource<GeoJSONSource>(LAYER)?.setData({
      type: "FeatureCollection",
      features: matches.map((s) => ({
        type: "Feature",
        properties: { id: s.id, month: monthIndex(s.opened) },
        geometry: { type: "Point", coordinates: s.point },
      })),
    });
  }, [map, matches]);

  useEffect(() => {
    if (!map?.getLayer(LAYER)) return;
    map.setFilter(LAYER, ["<=", ["get", "month"], month]);
    // Shops that opened this month glow yellow while the replay runs.
    map.setPaintProperty(LAYER, "circle-color",
      playing ? ["case", ["==", ["get", "month"], month], "#ffc928", "#12875a"] : "#12875a");
  }, [map, month, playing]);

  const visible = selected && matches.includes(selected) && monthIndex(selected.opened) <= month ? selected : null;

  function show(shop: Dispensary) {
    setPlaying(false);
    setMonth(lastMonth);
    setSelected(shop);
    map?.flyTo({ center: shop.point, zoom: 12, duration: prefersStill() ? 0 : 1800 });
  }

  function pick(m: number) {
    setPlaying(false);
    setMonth(m);
  }

  if (failed) return <p>The dispensary list didn&rsquo;t load. Refresh the page to try again.</p>;
  if (!file) return <p>Loading New York&rsquo;s dispensaries&hellip;</p>;

  const fetchedOn = new Date(`${file.fetched}T12:00:00Z`).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });
  const filtered = Boolean(query.trim() || region || openNow);

  return (
    <article className="listing">
      <header>
        <h2>New York, open for business</h2>
        <p className="when">Dec 2022 to today</p>
      </header>
      <p>
        These are the state&rsquo;s licensed dispensaries, in the order they opened.{" "}
        <strong>{duringOcm} of {filtered ? "these" : "the"} {matches.length}</strong> opened while I was
        supporting the Office of Cannabis Management.
      </p>

      <section className="timeline" aria-label="Openings by month">
        <div className="readout">
          <strong>{shown}</strong> open to snag some flower{openNow && " right now"}
          <span>{monthName(month)}, {perMonth[month] ?? 0} new that month</span>
        </div>
        <div className="bars" aria-hidden="true">
          <div
            className="tenure"
            style={{
              left: `${(OCM_FROM / (lastMonth + 1)) * 100}%`,
              width: `${((OCM_TO - OCM_FROM + 1) / (lastMonth + 1)) * 100}%`,
            }}
          ><span>Me on the OCM project</span></div>
          {perMonth.map((n, i) => (
            <i key={i} title={`${monthName(i)}: ${n} opened`} data-on={i <= month} onClick={() => pick(i)}>
              <b style={{ height: `${(n / tallest) * 100}%` }} />
            </i>
          ))}
        </div>
        <div className="scrub">
          <button
            onClick={() => {
              if (!playing && month >= lastMonth) setMonth(0);
              setPlaying(!playing);
            }}
          >{playing ? "Pause" : "Replay"}</button>
          <input
            type="range" min={0} max={lastMonth} value={month}
            aria-label="Month" aria-valuetext={`${monthName(month)}, ${shown} open`}
            onChange={(e) => pick(Number(e.target.value))}
          />
        </div>
      </section>

      <section className="filters" aria-label="Filter dispensaries">
        <input
          type="search" placeholder="Search by name or city" aria-label="Search by name or city"
          value={query} onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="Region" value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">All regions</option>
          {regions.map((r) => <option key={r} value={r}>{r === "Richmond" ? "Staten Island" : r}</option>)}
        </select>
        <label>
          <input type="checkbox" checked={openNow} onChange={(e) => setOpenNow(e.target.checked)} /> Open right now
        </label>
      </section>

      {query.trim() && (
        <ul className="results">
          {matches.length === 0 && <li>No matches. Try a city, like Buffalo.</li>}
          {matches.slice(0, 5).map((s) => (
            <li key={s.id}><button onClick={() => show(s)}><strong>{s.name}</strong> {s.city}</button></li>
          ))}
          {matches.length > 5 && <li>and {matches.length - 5} more on the map</li>}
        </ul>
      )}

      <p className="note">
        Public data from the{" "}
        <a href="https://data.ny.gov/Economic-Development/Current-OCM-Licenses/jskf-tt3q">
          NYS Office of Cannabis Management
        </a>, fetched {fetchedOn}. Shops that have since closed aren&rsquo;t included, and{" "}
        {file.totalOpen - file.shops.length} open ones are missing because their address couldn&rsquo;t be located.
      </p>

      {map && visible && (
        <MapMarker map={map} at={visible.point} className="shop-marker">
          <ShopCard shop={visible} onClose={() => setSelected(null)} />
        </MapMarker>
      )}
    </article>
  );
}

function ShopCard({ shop, onClose }: { shop: Dispensary; onClose: () => void }) {
  const now = newYorkTime(new Date());
  const today = hoursOn(shop, now.day);
  return (
    <div className="shop">
      <button className="close" aria-label="Close" onClick={onClose}>×</button>
      <h3>{shop.name}</h3>
      <p>{shop.street}, {shop.city}</p>
      {today && (
        <p>
          <strong>{isOpen(shop, now) ? "Open now" : "Closed now"}</strong>
          {today !== "Closed" && `, ${today.replace(/\b0(?=\d:)/g, "")} today`}
        </p>
      )}
      <p className="meta">Opened {monthName(monthIndex(shop.opened))}<br />License {shop.id}</p>
    </div>
  );
}
