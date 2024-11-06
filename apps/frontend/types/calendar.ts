/** Two `YYYY-MM-DD` dates, both included; one day when they are the same. */
export interface DateRange {
  from: string;
  to: string;
}

export interface CalendarDay {
  date: string;
  /** The day of the month, "12". */
  number: string;
  /** "Lørdag 12. december 2026", for screen readers. */
  label: string;
  inMonth: boolean;
  today: boolean;
  /** The picked day, or either end of a picked range. */
  selected: boolean;
  /** Between the two ends of a picked range. */
  inRange: boolean;
  /** The first and last day of a range longer than a day, where the range's band begins and ends. */
  rangeStart: boolean;
  rangeEnd: boolean;
  /** The one day in the grid reachable with Tab; the arrow keys move it. */
  active: boolean;
}

export interface CalendarMonthView {
  /** The month's first day, `YYYY-MM-01`. */
  month: string;
  /** "December 2026". */
  label: string;
  weeks: CalendarDay[][];
}
