import type { CityStop } from "@/lib/stops";
import { ProximityCheck } from "./ProximityCheck";

/** Laid out like a store listing: name, hours, then what's on the menu. */
export function CityCard({ city }: { city: CityStop }) {
  return (
    <article className="listing">
      <header>
        <h2>{city.title ?? city.label}{city.local && <span lang="ko"> {city.local}</span>}</h2>
        <p className="when">{city.when}</p>
      </header>
      <p>{city.intro}</p>
      {city.id === "ocm" && <ProximityCheck />}
      {city.entries.length > 0 && <ul className="entries">
        {city.entries.map((e) => (
          <li key={`${e.title} ${e.org}`}>
            <h3>{e.org ?? e.title}</h3>
            <p className="meta">{[e.org && e.title, e.dates].filter(Boolean).join(", ")}</p>
            <p>{e.text}</p>
          </li>
        ))}
      </ul>}
      {city.menu.length > 0 && (
        <section>
          <h3>On the menu</h3>
          <ul className="menu">{city.menu.map((m) => <li key={m}>{m}</li>)}</ul>
        </section>
      )}
    </article>
  );
}
