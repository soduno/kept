import type { BookingToday, TodayBooking } from "@kept/contracts";
import { bookingProduct, periodBooking } from "./booking-period.js";
import type { LineRow, TodayRow } from "./bookings.repository.js";

type LineMoment = "startsAt" | "endsAt";

/**
 * The booking once for each time today that some of its lines go out or come back, with only
 * those lines: a product handed out on another day isn't on today's card.
 */
function movesToday(row: TodayRow, moment: LineMoment): TodayBooking[] {
  const byTime = new Map<number, LineRow[]>();
  for (const line of row.products) {
    const time = Date.parse(line[moment]);
    if (time < row.dayStart.getTime() || time >= row.dayEnd.getTime()) continue;
    byTime.set(time, [...(byTime.get(time) ?? []), line]);
  }

  return [...byTime].map(([time, lines]) => ({
    ...periodBooking(row),
    [moment]: new Date(time).toISOString(),
    products: lines.map(bookingProduct),
  }));
}

function byMoment(moment: LineMoment) {
  return (a: TodayBooking, b: TodayBooking) => Date.parse(a[moment]) - Date.parse(b[moment]);
}

/** An overdue rental is in "Kræver handling", not among today's returns. */
export function bookingToday(rows: TodayRow[], now: Date): BookingToday {
  const overdue = rows.filter((row) => row.overdue);
  const colliding = rows.filter((row) => row.conflict && !row.overdue && row.endsAt > now);

  return {
    handOuts: rows.flatMap((row) => movesToday(row, "startsAt")).sort(byMoment("startsAt")),
    returns: rows
      .filter((row) => !row.overdue)
      .flatMap((row) => movesToday(row, "endsAt"))
      .sort(byMoment("endsAt")),
    attention: [...overdue, ...colliding].map(periodBooking),
  };
}
