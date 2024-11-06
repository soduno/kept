import { weekOf } from "@/lib/calendar/date-ranges";
import { addDays } from "@/lib/format/date";

const DAYS_PER_WEEK = 7;

/** The weeks, Monday first, that cover `isoDate`'s month, as `YYYY-MM-DD` dates. */
export function calendarWeeks(isoDate: string): string[][] {
  const first = `${isoDate.slice(0, 7)}-01`;
  let day = weekOf(first).from;

  const weeks: string[][] = [];
  while (weeks.length === 0 || day.slice(0, 7) === first.slice(0, 7)) {
    const week = [];
    for (let index = 0; index < DAYS_PER_WEEK; index += 1) {
      week.push(day);
      day = addDays(day, 1);
    }
    weeks.push(week);
  }
  return weeks;
}
