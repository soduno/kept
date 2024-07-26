import { BOOKING_TIME_ZONE } from "@/constants/bookings/bookings.constants";

const ISO_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: BOOKING_TIME_ZONE });
const DAY_HEADING = new Intl.DateTimeFormat("da-DK", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Today's date in Copenhagen as `YYYY-MM-DD`. */
export function todayIso(): string {
  return ISO_DATE.format(new Date());
}

/** "Mandag 7. december 2026" for a `YYYY-MM-DD` date, moved by `days`. */
export function formatDayHeading(isoDate: string, days: number): string {
  const parts = dayParts(isoDate, days);
  const weekday = parts.weekday ?? "";

  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${parts.day}. ${parts.month} ${parts.year}`;
}

/** "mandag" for a `YYYY-MM-DD` date, moved by `days`. */
export function formatWeekday(isoDate: string, days: number): string {
  return dayParts(isoDate, days).weekday ?? "";
}

const LONG_DATE = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "7. december 2026" for a `YYYY-MM-DD` date. */
export function formatLongDate(isoDate: string): string {
  return LONG_DATE.format(new Date(`${isoDate}T12:00:00Z`));
}

const MONTH = new Intl.DateTimeFormat("da-DK", { month: "long", year: "numeric", timeZone: "UTC" });

/** "december 2026" for a `YYYY-MM-DD` date. */
export function formatMonth(isoDate: string): string {
  return MONTH.format(new Date(`${isoDate}T12:00:00Z`));
}

/** "7/12" for a `YYYY-MM-DD` date. */
export function formatShortDate(isoDate: string): string {
  const [, month, day] = isoDate.split("-").map(Number);
  return `${day}/${month}`;
}

/** The `YYYY-MM-DD` date `days` after `isoDate`. */
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** The last day of `isoDate`'s month, as `YYYY-MM-DD`. */
export function endOfMonth(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + 1, 0);
  return date.toISOString().slice(0, 10);
}

function dayParts(isoDate: string, days: number): Partial<Record<string, string>> {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);

  return Object.fromEntries(DAY_HEADING.formatToParts(date).map((part) => [part.type, part.value]));
}
