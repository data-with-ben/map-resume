import type { Map as MapLibreMap, PaddingOptions } from "maplibre-gl";
import { pointOnRoute, wrapLng, type CityStop, type LngLat, type Route } from "./stops";

const isWide = () => window.matchMedia("(min-width: 861px)").matches;
export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Room for the card, plus headroom because scenes stand above their pin. */
export function cardPadding(kind: "start" | "city" | "newyork"): PaddingOptions {
  const h = window.innerHeight;
  if (isWide()) {
    const left = kind === "start" ? window.innerWidth * 0.42 : 450;
    return { left, right: 24, top: kind === "city" ? 250 : 70, bottom: kind === "start" ? 20 : 90 };
  }
  if (kind === "start") return { left: 0, right: 0, top: h * 0.5, bottom: 0 };
  return { left: 8, right: 8, top: kind === "city" ? 230 : 64, bottom: h * 0.5 };
}

const FLIGHT_PADDING: PaddingOptions = { left: 0, right: 0, top: 40, bottom: 60 };

/** Zoom at which the globe fills `fill` of the space left over by the padding. */
export function globeZoom(lat: number, fill: number, padding: PaddingOptions): number {
  const w = window.innerWidth - (padding.left ?? 0) - (padding.right ?? 0);
  const h = window.innerHeight - (padding.top ?? 0) - (padding.bottom ?? 0);
  const diameter = Math.min(w, h) * fill;
  // MapLibre scales the globe by latitude so that it lines up with Mercator.
  return Math.log2((diameter * Math.PI) / 512) + Math.log2(Math.cos((lat * Math.PI) / 180));
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function mixPadding(a: PaddingOptions, b: PaddingOptions, t: number): PaddingOptions {
  const side = (k: keyof PaddingOptions) => mix(a[k] ?? 0, b[k] ?? 0, t);
  return { left: side("left"), right: side("right"), top: side("top"), bottom: side("bottom") };
}

export const FLIGHT_MS = 8000;

/**
 * Flies the camera along a route. Resolves true on arrival, or false if the
 * signal aborts first (the visitor skipped ahead or picked another stop).
 */
export function fly(
  map: MapLibreMap,
  route: Route,
  to: CityStop,
  onFrame: (at: LngLat, tilt: number, progress: number) => void,
  signal: AbortSignal,
): Promise<boolean> {
  const startZoom = map.getZoom();
  const startPadding = map.getPadding();
  const endPadding = cardPadding("city");
  const startedAt = performance.now();

  return new Promise((resolve) => {
    const frame = (now: number) => {
      if (signal.aborted) return resolve(false);
      const raw = Math.min(1, Math.max(0, (now - startedAt) / FLIGHT_MS));
      const t = ease(raw);
      const [lng, lat] = pointOnRoute(route, t);
      const [lng1, lat1] = pointOnRoute(route, Math.max(0, t - 0.01));
      const [lng2, lat2] = pointOnRoute(route, Math.min(1, t + 0.01));

      // Pull back to see the globe, hold, then drop in. Zero at both ends.
      const away = Math.min(1, Math.sin(Math.PI * raw) * 1.35) ** 1.5;
      const cityZoom = mix(startZoom, to.zoom, raw);
      const cityPadding = mixPadding(startPadding, endPadding, raw);
      const wide = globeZoom(lat, 1.1, FLIGHT_PADDING);

      map.jumpTo({
        center: [wrapLng(lng), lat],
        zoom: mix(cityZoom, wide, away),
        padding: mixPadding(cityPadding, FLIGHT_PADDING, away),
        pitch: 0,
        bearing: 0,
      });
      const climb = Math.atan2(lat2 - lat1, Math.abs(lng2 - lng1) * Math.cos((lat * Math.PI) / 180));
      onFrame([lng, lat], Math.max(-30, Math.min(30, (climb * 180) / Math.PI)), t);

      if (raw < 1) requestAnimationFrame(frame);
      else resolve(true);
    };
    requestAnimationFrame(frame);
  });
}
