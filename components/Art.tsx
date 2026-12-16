import type { ReactNode } from "react";

const INK = "#153243";
const CORAL = "#ff6b57";
const SUN = "#ffc928";
const CREAM = "#fffaf0";
const GLASS = "#bfe9f2";

/** Twin-engine wide-body jet, after the 767, flying right. */
export function Plane() {
  return (
    <svg viewBox="0 0 240 160" width="220" aria-hidden="true">
      {/* far wing and tailplane */}
      <path d="M118 74 88 40H100L156 74Z" fill="#a9bfc7" />
      <path d="M30 76 14 62H24L54 75Z" fill="#a9bfc7" />
      {/* fin */}
      <path d="M22 80 8 24H32L68 72Z" fill={CORAL} />
      <path d="M13 44 11 34H39L46 44Z" fill={SUN} />
      {/* fuselage */}
      <path d="M14 76C30 71 48 70 64 70H190C212 70 231 81 233 90 231 99 214 106 192 106H92C58 106 32 94 14 80Z" fill="#fff" />
      <path d="M30 89C48 99 68 106 92 106H192C214 106 231 99 233 92 190 98 90 98 30 89Z" fill={CORAL} />
      <path d="M207 76C214 78 220 81 224 85H209Z" fill={INK} />
      <path d="M72 83H196" stroke={INK} strokeWidth="5" strokeDasharray="3.500 4.500" />
      <path d="M66 77V93M201 77V93" stroke="#a9bfc7" strokeWidth="2" />
      {/* near tailplane */}
      <path d="M28 82 4 98H18L58 86Z" fill="#dbe6e9" />
      {/* engine, then the near wing over it */}
      <path d="M112 110H140C147 110 149 115 149 119S147 128 140 128H116C110 126 106 122 104 119 106 115 108 112 112 110Z" fill={SUN} />
      <path d="M141 110C147 110 149 115 149 119S147 128 141 128Z" fill={INK} />
      <path d="M106 94 54 146H70L162 100C158 95 150 93 142 93Z" fill="#dbe6e9" />
      <path d="M106 94 54 146H60L118 93Z" fill="#fff" />
      <path d="M54 146 63 137H86L70 146Z" fill={CORAL} />
    </svg>
  );
}

function Wheel({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${-r})`}>
      <circle r={r} fill={INK} />
      <circle r={r * 0.5} fill={CREAM} />
    </g>
  );
}

/** Two-tone camper van facing right. The origin is the road, under its middle. */
function Van({ color, shade, children }: { color: string; shade: string; children?: ReactNode }) {
  return (
    <g>
      <ellipse cx="0" cy="0" rx="70" ry="5" fill={INK} fillOpacity=".2" />
      <g className="idle">
        {children}
        <path d="M-64-34C-64-60-58-68-42-68H36C54-68 62-54 67-34Z" fill={CREAM} />
        <path d="M-65-36H67C70-30 71-22 71-14 71-10 68-8 64-8H-60C-64-8-67-10-67-14Z" fill={color} />
        <path d="M-67-18H71V-14C71-10 68-8 64-8H-60C-64-8-67-10-67-14Z" fill={shade} />
        <path d="M-56-58H-36V-41H-58ZM-30-58H-8V-41H-30ZM-2-58H20V-41H-2ZM26-58H38C46-58 51-50 54-41H26Z" fill={INK} />
        <path d="M-50-58H-44L-51-41H-57ZM-22-58H-15L-22-41H-29ZM6-58H13L6-41H-1ZM34-58H41L34-41H27Z" fill={GLASS} fillOpacity=".55" />
        <path d="M-5-38V-10M23-38V-10" stroke={shade} strokeWidth="2" />
        <path d="M14-30H19M30-30H35" stroke={CREAM} strokeWidth="3" strokeLinecap="round" />
        <circle cx="65" cy="-27" r="5" fill="#fff0bd" />
        <path d="M60-11H74" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
      </g>
      <Wheel x={-38} r={12} />
      <Wheel x={42} r={12} />
    </g>
  );
}

/** Delivery scooter facing right. The origin is the road, under its middle. */
function Scooter({ children }: { children?: ReactNode }) {
  return (
    <g>
      <ellipse cx="0" cy="0" rx="42" ry="4" fill={INK} fillOpacity=".2" />
      <g className="idle">
        {children}
        <rect x="-44" y="-52" width="26" height="24" rx="4" fill={SUN} />
        <path d="M-44-42H-18" stroke="#e0a50c" strokeWidth="3" />
        <path d="M-36-28H-2C0-28 2-26 2-23V-14H18L24-48" fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M-40-10C-42-28-28-28-14-27L-4-26C0-25 2-20 2-12L-8-8H-34Z" fill={CORAL} />
        <path d="M16-12 22-44C30-40 34-26 34-14Z" fill={CORAL} />
        <path d="M18-50 30-54" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <circle cx="29" cy="-42" r="5" fill="#fff0bd" />
      </g>
      <Wheel x={-26} r={10} />
      <Wheel x={30} r={10} />
    </g>
  );
}

function Scene({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 300 250" width="300" role="img" aria-label={label}>
      <ellipse cx="150" cy="226" rx="142" ry="20" fill={INK} fillOpacity=".16" />
      <ellipse cx="150" cy="216" rx="142" ry="22" fill="#7cc65b" />
      <ellipse cx="150" cy="211" rx="142" ry="21" fill="#9bdc74" />
      {children}
    </svg>
  );
}

export function WorcesterScene() {
  return (
    <Scene label="A giant smiley face beaming over a Worcester three-decker house and a camper van with suitcases on the roof">
      {/* The smiley was drawn in Worcester in 1963, so it gets top billing */}
      <g className="smiley">
        <circle cx="216" cy="60" r="74" fill="#ffd400" stroke={INK} strokeWidth="4" />
        <ellipse cx="193" cy="38" rx="7" ry="14" fill={INK} />
        <ellipse cx="239" cy="38" rx="7" ry="14" fill={INK} />
        <path d="M168 66Q216 130 264 66" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M162 69 173 62M259 62 270 69" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </g>
      <path d="M30 74H140V208H30Z" fill="#7cc7e8" />
      <path d="M22 62H148V76H22Z" fill={INK} />
      {[84, 126, 168].map((y) => (
        <g key={y}>
          <rect x="42" y={y} width="18" height="22" rx="2" fill="#fff6d6" />
          <rect x="72" y={y - 2} width="60" height="32" fill="#4fa6cc" />
          <rect x="94" y={y + 2} width="16" height="28" rx="2" fill={CORAL} />
          <path d={`M68 ${y + 30}H140M72 ${y + 20}H136M76 ${y + 20}V${y + 30}M88 ${y + 20}V${y + 30}M116 ${y + 20}V${y + 30}M128 ${y + 20}V${y + 30}`} stroke="#fff" strokeWidth="4" />
        </g>
      ))}
      <g transform="translate(204 216)">
        <Van color="#2aa7a0" shade="#1f8680">
          <path d="M-46-72H30" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <rect x="-42" y="-92" width="34" height="19" rx="4" fill={CORAL} />
          <path d="M-33-92V-73M-17-92V-73" stroke={INK} strokeWidth="3" />
          <rect x="-4" y="-87" width="28" height="14" rx="4" fill={SUN} />
        </Van>
      </g>
    </Scene>
  );
}

/** A player from Unicorn Ninjas, the card game. Drawn in a 60 x 66 box. */
function UnicornNinja({ color }: { color: string }) {
  return (
    <g>
      <path d="M18 8 24-18 30 8Z" fill={SUN} />
      <path d="M21-4H27M19 3H29" stroke="#fff" strokeWidth="2" />
      <path d="M6 20-12 12-7 22-14 30 5 27Z" fill={CORAL} />
      <circle cx="24" cy="26" r="22" fill={color} />
      <path d="M8 40H40V66H8Z" fill={color} />
      <rect x="6" y="18" width="36" height="15" rx="7.5" fill="#fff" />
      <circle cx="19" cy="25.500" r="3" fill={INK} />
      <circle cx="33" cy="25.500" r="3" fill={INK} />
    </g>
  );
}

export function SeoulScene() {
  return (
    <Scene label="A unicorn ninja riding a delivery scooter past N Seoul Tower and a palace gate">
      {/* Namsan and the tower */}
      <path d="M20 210C50 130 90 118 120 140 146 160 156 190 164 210Z" fill="#4fae6a" />
      <path d="M88 60H96V134H88Z" fill="#fff" />
      <path d="M90 14H94V50H90Z" fill={CORAL} />
      <path d="M74 50H110L104 70H80Z" fill={INK} />
      <path d="M78 56H106" stroke={SUN} strokeWidth="4" strokeDasharray="5 4" />
      <path d="M80 132H104V142H80Z" fill="#cfe8ee" />
      {/* palace gate, with a second ninja behind it */}
      <g transform="translate(236 78)"><g className="ninja"><UnicornNinja color="#e9559b" /></g></g>
      <path d="M186 150H278V208H186Z" fill="#e2574c" />
      <path d="M216 170H248V208H216Z" fill={INK} />
      <path d="M166 152C188 148 194 132 200 122H264C270 132 276 148 298 152Z" fill="#2f7f79" />
      <path d="M178 154H286" stroke={SUN} strokeWidth="5" />
      <g transform="translate(142 220)">
        <g className="ride">
          <Scooter><g transform="translate(-28 -82) scale(.86)"><UnicornNinja color="#8b5bd6" /></g></Scooter>
        </g>
      </g>
    </Scene>
  );
}

export function AlbanyScene() {
  return (
    <Scene label="A camper van with a surfboard on top, and a laptop on a camp table, in front of Albany's Empire State Plaza and The Egg">
      {/* Empire State Plaza */}
      <path d="M36 22H74V206H36Z" fill="#fff" />
      <path d="M44 30V200M52 30V200M60 30V200M67 30V200" stroke="#a9cfdc" strokeWidth="3" />
      {[198, 224, 250].map((x) => (
        <g key={x}>
          <path d={`M${x} 82H${x + 18}V206H${x}Z`} fill="#e4f1f4" />
          <path d={`M${x} 82H${x + 6}V206H${x}Z`} fill="#b7d6df" />
        </g>
      ))}
      {/* The Egg */}
      <path d="M112 206 118 152H144L150 206Z" fill="#cfd9d8" />
      <path d="M82 122H180C176 154 154 166 131 166S86 154 82 122Z" fill="#f2f5f3" />
      <path d="M82 122H180L179 130H83Z" fill="#a9cfdc" />
      {/* camp table, laptop and coffee */}
      <path d="M48 222 66 196M92 222 74 196" stroke="#8f5526" strokeWidth="5" strokeLinecap="round" />
      <rect x="34" y="192" width="74" height="8" rx="4" fill="#b8743a" />
      <path d="M46 156H90L92 192H44Z" fill={INK} />
      <g className="code" strokeWidth="3.500" strokeLinecap="round">
        <path d="M52 164H68" stroke={SUN} />
        <path d="M56 171H82" stroke="#7fe0d6" />
        <path d="M56 178H74" stroke="#ff8d7c" />
        <path d="M52 185H62" stroke={SUN} />
      </g>
      <path d="M96 181H105V192H96Z" fill="#fff" stroke={CORAL} strokeWidth="2.500" />
      <g transform="translate(198 220)">
        <Van color={CORAL} shade="#dc4f3d">
          <path d="M-34-68V-76M28-68V-76" stroke={INK} strokeWidth="4" />
          <path d="M-62-80C-36-90 34-90 60-80 34-72-36-72-62-80Z" fill={SUN} />
          <path d="M-56-80H54" stroke="#6a5bd0" strokeWidth="3" />
        </Van>
      </g>
    </Scene>
  );
}

/** Smiling sun, after the Worcester smiley. */
export function Sun() {
  return (
    <svg className="sun" viewBox="0 0 200 200" aria-hidden="true">
      <g className="rays" stroke={SUN} strokeWidth="12" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M100 8V24" transform={`rotate(${i * 30} 100 100)`} />
        ))}
      </g>
      <circle cx="100" cy="100" r="62" fill="#ffd84a" />
      <ellipse cx="80" cy="86" rx="6" ry="11" fill={INK} />
      <ellipse cx="120" cy="86" rx="6" ry="11" fill={INK} />
      <path d="M64 108Q100 152 136 108" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export function Cloud({ className }: { className: string }) {
  return (
    <svg className={`cloud ${className}`} viewBox="0 0 200 90" aria-hidden="true">
      <path d="M40 84C4 84 4 44 38 44 40 10 92 2 106 32 130 16 160 32 156 54 196 54 194 84 164 84Z" fill="#fff" />
    </svg>
  );
}
