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

const DAY_AND_MONTH = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const SHORT_DAY = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** "9. dec" for a `YYYY-MM-DD` date. */
export function formatShortDay(isoDate: string): string {
  return SHORT_DAY.format(new Date(`${isoDate}T12:00:00Z`)).replace(/\.$/, "");
}

/** "9. dec", "8.–11. dec" or "28. dec – 2. jan"; with the years when they differ. */
export function formatDayRange(from: string, to: string): string {
  if (from === to) return formatShortDay(from);
  if (from.slice(0, 4) !== to.slice(0, 4)) {
    return `${formatShortDay(from)} ${from.slice(0, 4)} – ${formatShortDay(to)} ${to.slice(0, 4)}`;
  }
  if (from.slice(0, 7) === to.slice(0, 7)) return `${Number(from.slice(8))}.–${formatShortDay(to)}`;
  return `${formatShortDay(from)} – ${formatShortDay(to)}`;
}

/** "9. december", "9.–22. december" or "28. december – 3. januar". */
export function formatPeriodHeading(from: string, to: string): string {
  const fromLabel = DAY_AND_MONTH.format(new Date(`${from}T12:00:00Z`));
  const toLabel = DAY_AND_MONTH.format(new Date(`${to}T12:00:00Z`));
  if (from === to) return fromLabel;
  if (from.slice(0, 7) === to.slice(0, 7)) return `${Number(from.slice(8))}.–${toLabel}`;
  return `${fromLabel} – ${toLabel}`;
}

/** "I dag, 9. dec – 22. dec 2026": the period button's label. */
export function formatPeriodLabel(from: string, to: string, today: string): string {
  const prefix = from === today ? "I dag, " : "";
  if (from === to) return `${prefix}${formatShortDay(from)} ${from.slice(0, 4)}`;
  if (from.slice(0, 4) !== to.slice(0, 4)) return `${prefix}${formatDayRange(from, to)}`;
  return `${prefix}${formatShortDay(from)} – ${formatShortDay(to)} ${to.slice(0, 4)}`;
}

/** "09-12-2026", as the period fields show a date. */
export function formatInputDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day}-${month}-${year}`;
}

const INPUT_DATE = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/;

/** The `YYYY-MM-DD` date typed as "9-12-2026" or "09.12.2026", or null when it is no date. */
export function parseInputDate(text: string): string | null {
  const match = INPUT_DATE.exec(text.trim());
  if (!match) return null;
  const [, day = "", month = "", year = ""] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), 12));
  const isoDate = date.toISOString().slice(0, 10);
  return isoDate === `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` ? isoDate : null;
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

/** The same day `months` later, or that month's last day when it is shorter. */
export function addMonths(isoDate: string, months: number): string {
  const [year = 0, month = 1, day = 1] = isoDate.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1 + months, 1, 12));
  const lastDay = Number(endOfMonth(first.toISOString().slice(0, 10)).slice(8));
  first.setUTCDate(Math.min(day, lastDay));
  return first.toISOString().slice(0, 10);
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
