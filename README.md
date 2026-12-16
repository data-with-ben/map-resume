# Ben Sadick, mapped

A résumé as a trip: Worcester, Seoul, Albany, then the licensed dispensaries of New York, in the order they opened.

Next.js, TypeScript, React and MapLibre GL, with free [OpenFreeMap](https://openfreemap.org) tiles. No API keys.

```sh
npm install
npm run dev          # http://localhost:3000
npm run data         # refresh the dispensaries from data.ny.gov
npm run resume:pdf   # print /resume to resume/ (site must be running)
```

## Where things are

| To change | Edit |
|---|---|
| Résumé facts (page and PDF) | `lib/resume.ts` |
| Card text, stops, flight paths | `lib/stops.ts` |
| Map colours | `lib/map-style.ts` |
| The vehicles and scenes | `components/Art.tsx` |

## Data

- Dispensaries come from New York's public [Current OCM Licenses](https://data.ny.gov/Economic-Development/Current-OCM-Licenses/jskf-tt3q) list, geocoded with the US Census geocoder. Contact names in the source are never downloaded.
- Coastlines are from Natural Earth (public domain).

## Phone number

`RESUME_PHONE` lives in `.env.local`, which git ignores, so it shows up locally and in the PDF. Let the host build the site rather than uploading a local build, or the number goes with it.
