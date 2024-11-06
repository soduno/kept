import { monthOf, weekOf } from "@/lib/calendar/date-ranges";
import { addDays, addMonths } from "@/lib/format/date";
import type { DateRange } from "@/types/calendar";

/** The period picker's shortcuts, counted from `today`. */
export function periodShortcuts(today: string): { label: string; range: DateRange }[] {
  const tomorrow = addDays(today, 1);
  return [
    { label: "I dag", range: { from: today, to: today } },
    { label: "I morgen", range: { from: tomorrow, to: tomorrow } },
    { label: "Denne uge", range: weekOf(today) },
    { label: "Næste 7 dage", range: { from: today, to: addDays(today, 6) } },
    { label: "Næste 14 dage", range: { from: today, to: addDays(today, 13) } },
    { label: "Denne måned", range: monthOf(today) },
    { label: "Næste måned", range: monthOf(addMonths(`${today.slice(0, 7)}-01`, 1)) },
  ];
}
