import type {
  BookingConflict,
  BookingDay,
  TimelineBooking,
  TimelineResource,
} from "@kept/contracts";
import { INVOICEABLE_STATUSES, MINUTE_MS } from "./bookings.constants.js";
import type { DayRow } from "./bookings.repository.js";

/** A day row that holds a booking. */
export type BookedRow = DayRow & {
  bookingId: string;
  title: string;
  status: NonNullable<DayRow["status"]>;
  startsAt: Date;
  endsAt: Date;
  blockedFrom: Date;
  blockedTo: Date;
};

export function isBooked(row: DayRow): row is BookedRow {
  return row.bookingId !== null;
}

/** The day's rows grouped by resource, in the order the query returned them. */
export function byResource(rows: DayRow[]): DayRow[][] {
  const groups = new Map<string, DayRow[]>();
  for (const row of rows) {
    const group = groups.get(row.resourceId) ?? [];
    group.push(row);
    groups.set(row.resourceId, group);
  }
  return [...groups.values()];
}

export function timelineBooking(row: BookedRow, conflict: boolean): TimelineBooking {
  return {
    id: row.bookingId,
    title: row.title,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    status: row.status,
    conflict,
  };
}

/**
 * Every pair of a resource's bookings that overlap, the later one being the one that collides,
 * and the ids of all bookings in a pair.
 */
function conflictsOf(bookings: BookedRow[]) {
  const conflicts: BookingConflict[] = [];
  const collidingIds = new Set<string>();
  bookings.forEach((booking, index) => {
    for (const earlier of bookings.slice(0, index)) {
      const startsAt = Math.max(earlier.startsAt.getTime(), booking.startsAt.getTime());
      const endsAt = Math.min(earlier.endsAt.getTime(), booking.endsAt.getTime());
      if (startsAt >= endsAt) continue;
      collidingIds.add(booking.bookingId).add(earlier.bookingId);
      conflicts.push({
        resourceId: booking.resourceId,
        resourceName: booking.resourceName,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        bookingTitle: booking.title,
        overlapsTitle: earlier.title,
      });
    }
  });
  return { conflicts, collidingIds };
}

/** Minutes of `row` inside the working day. */
function workMinutes(row: BookedRow): number {
  const from = Math.max(row.startsAt.getTime(), row.workStart.getTime());
  const to = Math.min(row.endsAt.getTime(), row.workEnd.getTime());
  return Math.max(0, to - from) / MINUTE_MS;
}

function isReadyToInvoice(row: BookedRow, now: Date): boolean {
  const invoiceable: readonly string[] = INVOICEABLE_STATUSES;
  return (
    row.customerId !== null &&
    row.invoiceId === null &&
    invoiceable.includes(row.status) &&
    row.endsAt <= now
  );
}

export function bookingDay(date: string, rows: DayRow[], now: Date): BookingDay {
  const resources: TimelineResource[] = [];
  const conflicts: BookingConflict[] = [];
  const booked = rows.filter(isBooked);

  for (const group of byResource(rows)) {
    const [first] = group;
    if (!first) continue;
    const bookings = group.filter(isBooked);
    const { conflicts: resourceConflicts, collidingIds } = conflictsOf(bookings);
    conflicts.push(...resourceConflicts);
    resources.push({
      id: first.resourceId,
      name: first.resourceName,
      subtitle: first.typeName,
      bookings: bookings.map((booking) =>
        timelineBooking(booking, collidingIds.has(booking.bookingId)),
      ),
    });
  }

  const [first] = rows;
  const workdayMinutes = first
    ? (first.workEnd.getTime() - first.workStart.getTime()) / MINUTE_MS
    : 0;
  const available = resources.length * workdayMinutes;
  const used = booked.reduce((sum, row) => sum + workMinutes(row), 0);

  return {
    date,
    bookingCount: booked.filter((row) => row.status !== "linked").length,
    occupancyPercent: available === 0 ? 0 : Math.round((used / available) * 100),
    readyToInvoiceCount: booked.filter((row) => isReadyToInvoice(row, now)).length,
    resources,
    conflicts,
  };
}
