import type { StyleSpecification } from "maplibre-gl";

const INK = "#153243";
const LAND = "#ffedb3";
const SEA = "#3fbfd3";
const DETAIL_ZOOM = 4;
const name = ["coalesce", ["get", "name_en"], ["get", "name"]];

/** A sunny, deliberately sparse style over OpenFreeMap's free vector tiles. */
export const mapStyle = {
  version: 8,
  projection: { type: "globe" },
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: {
    omt: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
    // Natural Earth coastlines, bundled so the globe is never blank mid-flight.
    world: { type: "geojson", data: "/data/land.json" },
  },
  layers: [
    // Zoomed out: ocean, with bundled land on top. Zoomed in: land, with tiled water on top.
    { id: "base", type: "background", paint: { "background-color": ["step", ["zoom"], SEA, DETAIL_ZOOM, LAND] } },
    { id: "world", type: "fill", source: "world", maxzoom: DETAIL_ZOOM, paint: { "fill-color": LAND } },
    {
      id: "green", type: "fill", source: "omt", "source-layer": "landcover",
      filter: ["in", ["get", "class"], ["literal", ["wood", "grass", "farmland"]]],
      paint: { "fill-color": "#bfe39a", "fill-opacity": 0.55 },
    },
    {
      id: "ice", type: "fill", source: "omt", "source-layer": "landcover",
      filter: ["==", ["get", "class"], "ice"],
      paint: { "fill-color": "#ffffff" },
    },
    {
      id: "park", type: "fill", source: "omt", "source-layer": "park",
      paint: { "fill-color": "#a5d982", "fill-opacity": 0.4 },
    },
    {
      id: "water", type: "fill", source: "omt", "source-layer": "water", minzoom: DETAIL_ZOOM,
      paint: { "fill-color": SEA },
    },
    {
      id: "roads", type: "line", source: "omt", "source-layer": "transportation", minzoom: 7,
      filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary", "tertiary", "minor"]]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#ffffff",
        "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 7, 0.8, 12, 2.5, 16, 12],
      },
    },
    {
      id: "states", type: "line", source: "omt", "source-layer": "boundary", minzoom: DETAIL_ZOOM,
      filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": "#e0a24a", "line-width": 1.2, "line-dasharray": [3, 2] },
    },
    {
      id: "countries", type: "line", source: "omt", "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      layout: { "line-join": "round" },
      paint: { "line-color": "#d98a33", "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.7, 6, 2] },
    },
    {
      id: "road-names", type: "symbol", source: "omt", "source-layer": "transportation_name", minzoom: 13,
      layout: { "symbol-placement": "line", "text-field": name, "text-font": ["Noto Sans Regular"], "text-size": 12 },
      paint: { "text-color": INK, "text-halo-color": "#ffffff", "text-halo-width": 1.5 },
    },
    {
      id: "country-names", type: "symbol", source: "omt", "source-layer": "place", maxzoom: 5,
      filter: ["all", ["==", ["get", "class"], "country"], ["<=", ["get", "rank"], 2]],
      layout: {
        "text-field": name, "text-font": ["Noto Sans Bold"], "text-max-width": 7,
        "text-size": ["interpolate", ["linear"], ["zoom"], 1, 10, 5, 16],
      },
      paint: { "text-color": INK, "text-halo-color": "#fff7dd", "text-halo-width": 1.5 },
    },
    {
      id: "city-names", type: "symbol", source: "omt", "source-layer": "place", minzoom: 5,
      filter: ["in", ["get", "class"], ["literal", ["city", "town"]]],
      layout: {
        "text-field": name, "text-font": ["Noto Sans Regular"], "text-max-width": 8,
        "text-size": ["interpolate", ["linear"], ["zoom"], 5, 11, 11, 16],
        "symbol-sort-key": ["get", "rank"],
      },
      paint: { "text-color": INK, "text-halo-color": "#fff7dd", "text-halo-width": 1.5 },
    },
  ],
} as unknown as StyleSpecification; // expression tuples widen to arrays; MapLibre validates at load
