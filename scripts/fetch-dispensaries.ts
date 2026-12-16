/**
 * Pulls New York's public licence list, keeps the shops that are open, and
 * geocodes them with the US Census batch geocoder (free, no key).
 * The source has street addresses but no coordinates.
 *
 * Run: npm run data
 */
import { writeFile } from "node:fs/promises";
import type { Dispensary, DispensaryFile } from "../lib/dispensaries.ts";

const SOURCE = "https://data.ny.gov/resource/jskf-tt3q.json";
const GEOCODER = "https://geocoding.geo.census.gov/geocoder/locations/addressbatch";

// Select only the columns we show. The dataset also has a contact person's
// name, which has no business being on a public map, so we never request it.
const COLUMNS = [
  "license_number", "dba", "entity_name", "address_line_1", "city",
  "zip_code", "region", "hours_of_operation", "retail_date_opened_to_public",
] as const;
type Row = { [K in (typeof COLUMNS)[number]]?: string };

type Address = { id: string; street: string; city: string; zip: string };

/** Census matches bare street addresses best, so drop suites, units and floors. */
function bareStreet(street: string): string {
  return street
    .replace(/[,\s]+(ste|suite|unit|apt|fl|floor|bldg|building|store|space)\b.*$/i, "")
    .replace(/\s+#.*$/, "")
    .trim();
}

async function geocode(addresses: Address[]): Promise<Map<string, [number, number]>> {
  const csv = addresses
    .map((a) => [a.id, a.street, a.city, "NY", a.zip].map((v) => `"${v.replaceAll('"', "")}"`).join(","))
    .join("\n");
  const form = new FormData();
  form.set("benchmark", "Public_AR_Current");
  form.set("addressFile", new Blob([csv], { type: "text/csv" }), "addresses.csv");
  const res = await fetch(GEOCODER, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Census geocoder returned ${res.status}`);

  const found = new Map<string, [number, number]>();
  for (const line of (await res.text()).split("\n")) {
    // "id","input","Match","Exact","matched address","lng,lat","tiger id","side"
    const cells = [...line.matchAll(/"([^"]*)"/g)].map((m) => m[1] ?? "");
    const [lng, lat] = (cells[5] ?? "").split(",").map(Number);
    if (cells[0] && cells[2] === "Match" && lng && lat) {
      found.set(cells[0], [Number(lng.toFixed(5)), Number(lat.toFixed(5))]);
    }
  }
  return found;
}

const query = new URLSearchParams({
  $select: COLUMNS.join(","),
  $where:
    "license_status='Active' AND operational_status='Active' AND retail_date_opened_to_public IS NOT NULL",
  $order: "retail_date_opened_to_public,license_number",
  $limit: "10000",
});
const response = await fetch(`${SOURCE}?${query}`);
if (!response.ok) throw new Error(`data.ny.gov returned ${response.status}`);
const rows = (await response.json()) as Row[];

const addresses = rows.map((r) => ({
  id: r.license_number ?? "",
  street: r.address_line_1 ?? "",
  city: r.city ?? "",
  zip: (r.zip_code ?? "").slice(0, 5),
}));
const coords = await geocode(addresses);
const missed = addresses.filter((a) => !coords.has(a.id));
if (missed.length > 0) {
  const retry = await geocode(missed.map((a) => ({ ...a, street: bareStreet(a.street) })));
  for (const [id, point] of retry) coords.set(id, point);
}

const shops: Dispensary[] = rows.flatMap((r) => {
  const point = coords.get(r.license_number ?? "");
  if (!point || !r.license_number || !r.retail_date_opened_to_public) return [];
  return [{
    id: r.license_number,
    // Some filers typed a tax ID into the name field, as in "Shop LLC (new EIN ...)".
    name: (r.dba || r.entity_name || "Licensed dispensary").replace(/\s*\([^)]*\bEIN\b[^)]*\)/i, "").trim(),
    street: r.address_line_1 ?? "",
    city: r.city ?? "",
    region: r.region ?? "",
    hours: r.hours_of_operation ?? "",
    opened: r.retail_date_opened_to_public.slice(0, 10),
    point,
  }];
});

const file: DispensaryFile = {
  fetched: new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" }),
  totalOpen: rows.length,
  shops,
};
await writeFile("public/data/dispensaries.json", JSON.stringify(file));

console.log(`${rows.length} open shops, ${shops.length} placed on the map`);
for (const a of addresses.filter((x) => !coords.has(x.id))) {
  console.log(`  no match: ${a.street}, ${a.city} ${a.zip}`);
}
