export type LngLat = [number, number];
export type SceneId = "worcester" | "seoul" | "albany" | "ocm";

export type Entry = { title: string; org?: string; dates?: string; text: string };

export type Stop = {
  id: "start" | SceneId | "newyork";
  /** Short name used on the itinerary */
  label: string;
  /** Text on the button that leads here */
  cta: string;
};

export type CityStop = Stop & {
  id: SceneId;
  center: LngLat;
  zoom: number;
  /** Card heading, when it isn't just the city's name */
  title?: string;
  local?: string;
  when: string;
  intro: string;
  entries: Entry[];
  menu: string[];
};

export const cities: Record<SceneId, CityStop> = {
  worcester: {
    id: "worcester",
    label: "Worcester",
    cta: "Start the trip",
    center: [-71.802, 42.262],
    zoom: 6.3,
    when: "Where it starts",
    intro:
      "The smiley face was drawn here in 1963, which explains the sun on this map. It's also where this story starts.",
    entries: [
      {
        title: "B.S., English Literature",
        org: "University of Vermont",
        dates: "2007",
        text: "First I learned to write for people. Writing for computers came later.",
      },
    ],
    menu: [],
  },
  seoul: {
    id: "seoul",
    label: "Seoul",
    cta: "Fly to Seoul",
    center: [126.978, 37.566],
    zoom: 5.9,
    local: "서울",
    when: "Feb 2017 to Dec 2021",
    intro: "This is where I became a software developer, and helped other people become one too.",
    entries: [
      {
        title: "Software Developer",
        org: "Xailand",
        dates: "2020 to 2021",
        text: "Built a real estate app with real-time price estimates. When a leaked credential exposed our training data, the backups I owned meant zero data loss.",
      },
      {
        title: "Product / Tech Lead",
        org: "Apollo EduTech",
        dates: "2020 to 2021",
        text: "Led Unicorn Ninjas, a card game that teaches HTML, from prototype to a funded Kickstarter.",
      },
      {
        title: "Co-Organizer",
        org: "Code Seoul",
        dates: "2017 to 2021",
        text: "Ran JavaScript workshops and meetups, and mentored junior developers.",
      },
      {
        title: "Freelance Developer",
        org: "Practicality, remote",
        dates: "2018 to 2019",
        text: "Built a progressive web app that U.S. high schools and colleges use to run wrestling competitions.",
      },
    ],
    menu: ["Node.js", "Express", "Nuxt.js", "MySQL", "AWS", "PWAs", "Scrum"],
  },
  albany: {
    id: "albany",
    label: "Albany",
    cta: "Fly to Albany",
    center: [-73.756, 42.652],
    zoom: 6.3,
    when: "Dec 2021 to present",
    intro: "Back across the Pacific, to New York's capital and a consulting job.",
    entries: [
      {
        title: "Software Developer",
        org: "Jahnel Group",
        dates: "2021 to present",
        text: "React apps, .NET APIs and serverless AWS for clients across several industries, plus workshops on cloud technologies for fellow developers. The biggest project gets its own stop, next.",
      },
      {
        title: "Founder and developer",
        org: "Wicked Smaht",
        dates: "2026 to present",
        text: "An app that teaches students to spot scams and cyberbullying in a simulated social feed.",
      },
    ],
    menu: ["TypeScript", "React", "Next.js", "C# / .NET", "Python", "AWS SAM", "Azure", "CI/CD", "Claude Code"],
  },
  ocm: {
    id: "ocm",
    label: "OCM",
    cta: "Meet the regulator",
    center: [-73.756, 42.652],
    zoom: 13,
    title: "Putting weed on the map, for the regulator",
    when: "Mid-2024 to Nov 2026",
    intro:
      "I spent about two and a half years supporting New York's Office of Cannabis Management, as a subcontractor to EY through Jahnel Group. With another engineer, I built a proximity check that shows examiners whether a location meets the state's rules. Here's a toy version:",
    entries: [],
    menu: [],
  },
};

export const stops: Stop[] = [
  { id: "start", label: "Start", cta: "Start over" },
  cities.worcester,
  cities.seoul,
  cities.albany,
  cities.ocm,
  { id: "newyork", label: "New York", cta: "See what opened in New York" },
];

export const NEW_YORK_BOUNDS: [LngLat, LngLat] = [[-79.9, 40.45], [-71.8, 45.05]];

/** Keeps a longitude in [-180, 180). Routes run past the antimeridian on purpose. */
export const wrapLng = (lng: number) => ((((lng + 180) % 360) + 360) % 360) - 180;

/**
 * A flight is a quadratic curve in lng/lat rather than a great circle. The real
 * shortest path runs close to the North Pole, where the camera spins and there
 * is nothing to look at. This one crosses the Pacific.
 */
export type Route = { from: LngLat; bend: LngLat; to: LngLat };

const [wLng, wLat] = cities.worcester.center;
const [sLng, sLat] = cities.seoul.center;
const [aLng, aLat] = cities.albany.center;

export const routes = {
  outbound: { from: [wLng, wLat], bend: [(wLng + sLng - 360) / 2, 18], to: [sLng - 360, sLat] },
  homeward: { from: [sLng, sLat], bend: [(sLng + aLng + 360) / 2, 64], to: [aLng + 360, aLat] },
} satisfies Record<string, Route>;

export function pointOnRoute({ from, bend, to }: Route, t: number): LngLat {
  const u = 1 - t;
  const mix = (i: 0 | 1) => u * u * from[i] + 2 * u * t * bend[i] + t * t * to[i];
  return [mix(0), mix(1)];
}

export function routeBetween(from: Stop["id"], to: Stop["id"]): Route | null {
  if (from === "worcester" && to === "seoul") return routes.outbound;
  if (from === "seoul" && to === "albany") return routes.homeward;
  return null;
}
