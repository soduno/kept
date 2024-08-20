import type { AvailabilityQuery, BookingQuoteBody } from "@kept/contracts";

export const bookingKeys = {
  all: ["bookings"] as const,
  days: () => [...bookingKeys.all, "day"] as const,
  day: (date: string) => [...bookingKeys.days(), date] as const,
  /** Null while the form has no slot to ask about yet; such a query stays disabled. */
  availability: (query: AvailabilityQuery | null) =>
    [...bookingKeys.all, "availability", query] as const,
  quote: (body: BookingQuoteBody | null) => [...bookingKeys.all, "quote", body] as const,
};
