import { DAY_MS } from "@/constants/calendar/calendar.constants";
import { addDays, endOfMonth } from "@/lib/format/date";
import type { DateRange } from "@/types/calendar";

const DAYS_PER_WEEK = 7;

/** Monday to Sunday of the week `isoDate` falls in. */
export function weekOf(isoDate: string): DateRange {
  const mondayOffset = (new Date(`${isoDate}T12:00:00Z`).getUTCDay() + 6) % DAYS_PER_WEEK;
  const from = addDays(isoDate, -mondayOffset);
  return { from, to: addDays(from, DAYS_PER_WEEK - 1) };
}

export function monthOf(isoDate: string): DateRange {
  return { from: `${isoDate.slice(0, 7)}-01`, to: endOfMonth(isoDate) };
}

/** Days in the range, both ends included. */
export function rangeLength({ from, to }: DateRange): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) + 1;
}

/** The two dates as a range, earliest first. */
export function rangeBetween(first: string, second: string): DateRange {
  return first <= second ? { from: first, to: second } : { from: second, to: first };
}
