import type { BookingPeriod } from "@kept/contracts";

/** The period as it looks once the booking is cancelled, until the server's answer replaces it. */
export function withoutBooking(period: BookingPeriod, bookingId: string): BookingPeriod {
  return { ...period, bookings: period.bookings.filter((booking) => booking.id !== bookingId) };
}
