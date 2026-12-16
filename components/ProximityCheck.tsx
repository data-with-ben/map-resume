"use client";

import { useRef, useState, type PointerEvent } from "react";

const STREET = 1500; // feet
const places = [
  { name: "school", at: 300, limit: 500 },
  { name: "church", at: 1200, limit: 200 },
];
const WIDTH = 340; // of the drawing
const x = (feet: number) => 10 + (feet / STREET) * 320;
const feetAt = (drawingX: number) => ((drawingX - 10) / 320) * STREET;

/** Toy version of the rule that keeps dispensaries away from schools and houses of worship. */
export function ProximityCheck() {
  const [shop, setShop] = useState(620);
  const street = useRef<SVGSVGElement>(null);
  // Feet between the pointer and the pin when grabbed, so the pin doesn't jump. Null when not dragging.
  const grip = useRef<number | null>(null);

  const pointerFeet = (e: PointerEvent) => {
    const box = street.current!.getBoundingClientRect();
    return feetAt(((e.clientX - box.left) / box.width) * WIDTH);
  };
  const grab = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = pointerFeet(e) - shop;
  };
  const drag = (e: PointerEvent) => {
    if (grip.current === null) return;
    const feet = Math.round((pointerFeet(e) - grip.current) / 10) * 10;
    setShop(Math.min(STREET, Math.max(0, feet)));
  };
  const drop = () => { grip.current = null; };

  const blocker = places.find((p) => Math.abs(shop - p.at) < p.limit);
  const result = blocker
    ? `Too close: ${Math.abs(shop - blocker.at)} ft to ${blocker.name}, needs ${blocker.limit}.`
    : "Clear to open up shop.";

  return (
    <section className="check">
      {/* Above the street, so it stays in view while dragging on a phone */}
      <p className="verdict" data-ok={!blocker}>{result}</p>
      {/* The slider below does the same job for keyboards and screen readers. */}
      <svg ref={street} viewBox={`0 0 ${WIDTH} 104`} aria-hidden="true">
        <rect width="340" height="104" rx="12" fill="#9bdc74" />
        <rect y="70" width="340" height="20" fill="#153243" />
        {places.map((p) => {
          const from = x(Math.max(0, p.at - p.limit));
          const to = x(Math.min(STREET, p.at + p.limit));
          return <rect key={p.name} x={from} width={to - from} y="70" height="20" fill="#ff6b57" opacity=".6" />;
        })}
        <path d="M0 80H340" stroke="#ffc928" strokeWidth="2" strokeDasharray="10 8" />
        <g transform={`translate(${x(300)} 68)`}>
          <path d="M-28-24H28V0H-28Z" fill="#fff" />
          <path d="M-9-24 0-38 9-24V0H-9Z" fill="#cfe8ee" />
          <path d="M-4 0V-12H4V0ZM-23-17H-15V-9H-23ZM15-17H23V-9H15Z" fill="#153243" />
          <path d="M0-38V-52L12-48 0-43" fill="#ff6b57" stroke="#153243" />
        </g>
        <g transform={`translate(${x(1200)} 68)`}>
          <path d="M-16-20 0-32 16-20V0H-16Z" fill="#fff" />
          <path d="M-4 0V-11Q0-16 4-11V0Z" fill="#153243" />
          <path d="M0-32V-44M-4-40H4" stroke="#fff" strokeWidth="2.500" />
        </g>
        <g
          className="shop-pin" transform={`translate(${x(shop)} 80)`}
          onPointerDown={grab} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}
        >
          <rect x="-24" y="-40" width="48" height="56" fill="transparent" />
          <path d="M0 6C-16-12-15-32 0-32S16-12 0 6Z" fill={blocker ? "#f0503c" : "#12875a"} stroke="#fff" strokeWidth="2.500" />
          <path d="M-7-17-5-23H5L7-17V-10H-7Z" fill="#fff" />
        </g>
      </svg>
      <label htmlFor="shop">Drag the dispensary, or use the slider</label>
      <input
        id="shop" type="range" min={0} max={STREET} step={10} value={shop}
        aria-valuetext={result} onChange={(e) => setShop(Number(e.target.value))}
      />
      <p className="note">Made-up street. The real rules have more to them.</p>
    </section>
  );
}
