"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Marker, type Map as MapLibreMap, type PositionAnchor } from "maplibre-gl";
import type { LngLat } from "@/lib/stops";

/** Puts ordinary React children at a point on the map. */
export function MapMarker({
  map, at, anchor = "bottom", className, onMarker, children,
}: {
  map: MapLibreMap;
  at: LngLat;
  anchor?: PositionAnchor;
  className?: string;
  onMarker?: (marker: Marker | null) => void;
  children: ReactNode;
}) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [lng, lat] = at;
  const onMarkerRef = useRef(onMarker);
  const markerRef = useRef<Marker | null>(null);

  useEffect(() => {
    const el = document.createElement("div");
    if (className) el.className = className;
    const marker = new Marker({ element: el, anchor, opacityWhenCovered: "0" })
      .setLngLat([lng, lat])
      .addTo(map);
    // MapLibre labels every marker "Map marker"; our children carry real labels.
    el.removeAttribute("aria-label");
    el.removeAttribute("role");
    el.removeAttribute("tabindex");
    markerRef.current = marker;
    onMarkerRef.current?.(marker);
    setElement(el);
    return () => {
      onMarkerRef.current?.(null);
      marker.remove();
    };
    // Position changes are handled below without rebuilding the marker.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, anchor, className]);

  useEffect(() => {
    markerRef.current?.setLngLat([lng, lat]);
  }, [lng, lat]);

  return element ? createPortal(children, element) : null;
}
