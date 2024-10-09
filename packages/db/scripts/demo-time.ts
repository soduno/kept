/** Wall-clock times in Copenhagen, counted in days from today, for the demo bookings. */

const ZONE = "Europe/Copenhagen";
const DAY_MS = 24 * 60 * 60 * 1000;

const DATE_KEY = new Intl.DateTimeFormat("sv-SE", { timeZone: ZONE });
const OFFSET = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, timeZoneName: "longOffset" });
const SHORT_DATE = new Intl.DateTimeFormat("da-DK", {
  timeZone: ZONE,
  day: "numeric",
  month: "short",
});

/** The day `instant` falls on in Copenhagen, as YYYY-MM-DD. */
export function dateKey(instant: Date): string {
  return DATE_KEY.format(instant);
}

export function addDays(key: string, days: number): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

function zoneOffset(instant: Date): string {
  const name = OFFSET.formatToParts(instant).find((part) => part.type === "timeZoneName");
  return name?.value.replace("GMT", "") || "+00:00";
}

/** `hour` (10.5 is half past ten) on the day `days` from today, Copenhagen time. */
export function at(days: number, hour: number): Date {
  const key = addDays(dateKey(new Date()), days);
  const hours = String(Math.floor(hour)).padStart(2, "0");
  const minutes = String(Math.round((hour % 1) * 60)).padStart(2, "0");
  const local = `${key}T${hours}:${minutes}:00`;
  return new Date(`${local}${zoneOffset(new Date(`${local}Z`))}`);
}

export function isWeekend(days: number): boolean {
  const weekday = new Date(`${addDays(dateKey(new Date()), days)}T12:00:00Z`).getUTCDay();
  return weekday === 0 || weekday === 6;
}

export function shortDate(instant: Date): string {
  return SHORT_DATE.format(instant);
}
