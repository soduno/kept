import type { BookingPeriod, BookingProduct, PeriodBooking } from "@kept/contracts";
import type { LineRow, PeriodRow } from "./bookings.repository.js";

export function bookingProduct(line: LineRow): BookingProduct {
  return {
    name: line.name,
    typeName: line.typeName,
    quantity: line.quantity,
    startsAt: new Date(line.startsAt).toISOString(),
    endsAt: new Date(line.endsAt).toISOString(),
    conflict: line.conflict,
  };
}

export function periodBooking(row: PeriodRow): PeriodBooking {
  return {
    id: row.id,
    number: row.number,
    title: row.title,
    status: row.status,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    products: row.products.map(bookingProduct),
    conflict: row.conflict,
    overdue: row.overdue,
  };
}

export function bookingPeriod(from: string, to: string, rows: PeriodRow[]): BookingPeriod {
  return { from, to, bookings: rows.map(periodBooking) };
}
