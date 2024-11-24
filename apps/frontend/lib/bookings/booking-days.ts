import { zonedDate } from "@/lib/bookings/zoned-time";
import { addDays } from "@/lib/format/date";
import { formatClockOf } from "@/lib/format/date-time";
import type { DateRange } from "@/types/calendar";

/** The days a booking holds; one that ends at midnight is over the day before. */
export function bookingDays(booking: { startsAt: string; endsAt: string }): DateRange {
  const from = zonedDate(booking.startsAt);
  const endDate = zonedDate(booking.endsAt);
  const to = formatClockOf(booking.endsAt) === "00:00" ? addDays(endDate, -1) : endDate;
  return { from, to };
}
