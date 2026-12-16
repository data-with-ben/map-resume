export type Dispensary = {
  /** NYS licence number */
  id: string;
  name: string;
  street: string;
  city: string;
  region: string;
  /** "Sun: 11:00 AM - 09:00 PM; Mon: ..." as published by the state */
  hours: string;
  /** YYYY-MM-DD */
  opened: string;
  /** [lng, lat] */
  point: [number, number];
};

export type DispensaryFile = {
  /** YYYY-MM-DD */
  fetched: string;
  /** Includes shops whose address could not be geocoded */
  totalOpen: number;
  shops: Dispensary[];
};

const DAYS = ["Sun", "Mon", "Tues", "Wed", "Thurs", "Fri", "Sat"] as const;

/** Minutes since midnight for "09:30 PM" */
function minutes(clock: string): number | null {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(clock.trim());
  if (!m) return null;
  return (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3] === "PM" ? 720 : 0);
}

export function hoursOn(shop: Dispensary, day: number): string | null {
  const prefix = `${DAYS[day]}: `;
  const entry = shop.hours.split(";").map((s) => s.trim()).find((s) => s.startsWith(prefix));
  return entry ? entry.slice(prefix.length) : null;
}

/** Day of week and minute of day in New York, wherever the visitor is. */
export function newYorkTime(now: Date): { day: number; minute: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")),
    minute: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function isOpen(shop: Dispensary, { day, minute }: { day: number; minute: number }): boolean {
  const span = (d: number) => {
    const [from, to] = (hoursOn(shop, d) ?? "").split(" - ");
    const open = minutes(from ?? "");
    const close = minutes(to ?? "");
    // Closing at or before opening time means it closes after midnight.
    return open === null || close === null ? null : { open, close: close <= open ? close + 1440 : close };
  };
  const today = span(day);
  const yesterday = span((day + 6) % 7);
  return (
    (today !== null && minute >= today.open && minute < today.close) ||
    (yesterday !== null && minute + 1440 < yesterday.close)
  );
}

/** Months since the first shop opened in December 2022 */
export const monthIndex = (date: string) =>
  (Number(date.slice(0, 4)) - 2022) * 12 + Number(date.slice(5, 7)) - 12;

export function monthName(index: number): string {
  return new Date(Date.UTC(2022, 11 + index, 1)).toLocaleDateString("en-US", {
    month: "short", year: "numeric", timeZone: "UTC",
  });
}

/** Ben's stretch on the OCM project: mid-2024 (drawn from July) to November 2026 */
export const OCM_FROM = monthIndex("2024-07");
export const OCM_TO = monthIndex("2026-11");
