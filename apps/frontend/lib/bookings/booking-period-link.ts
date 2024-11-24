import { BOOKING_PERIOD_DAYS_MAX } from "@kept/contracts";
import { DEFAULT_PERIOD_DAYS } from "@/constants/bookings/bookings.constants";
import { BOOKINGS_HREF } from "@/constants/navigation/navigation.constants";
import { rangeLength } from "@/lib/calendar/date-ranges";
import { addDays, parseInputDate } from "@/lib/format/date";
import type { DateRange } from "@/types/calendar";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isoDateParam(value: string | string[] | undefined): string | null {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return null;
  const [year, month, day] = value.split("-");
  return parseInputDate(`${day}-${month}-${year}`);
}

/** The overview's link to a period, so it can be shared and survives a reload. */
export function bookingPeriodHref(range: DateRange): string {
  return `${BOOKINGS_HREF}?${new URLSearchParams({ from: range.from, to: range.to })}`;
}

/** The period the link names, or today and the next days when it names none or a bad one. */
export function readBookingPeriod(
  params: Record<string, string | string[] | undefined>,
  today: string,
): DateRange {
  const from = isoDateParam(params.from);
  const to = isoDateParam(params.to);
  if (from && to && from <= to && rangeLength({ from, to }) <= BOOKING_PERIOD_DAYS_MAX) {
    return { from, to };
  }
  return { from: today, to: addDays(today, DEFAULT_PERIOD_DAYS - 1) };
}
