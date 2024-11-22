import type { BookingPeriodQuery, BookingQuoteBody } from "@kept/contracts";

export const bookingKeys = {
  all: ["bookings"] as const,
  periods: () => [...bookingKeys.all, "period"] as const,
  period: (query: BookingPeriodQuery) => [...bookingKeys.periods(), query] as const,
  today: () => [...bookingKeys.all, "today"] as const,
  detail: (id: string) => [...bookingKeys.all, "detail", id] as const,
  /** Null while the form has nothing to price yet; such a query stays disabled. */
  quote: (body: BookingQuoteBody | null) => [...bookingKeys.all, "quote", body] as const,
};
