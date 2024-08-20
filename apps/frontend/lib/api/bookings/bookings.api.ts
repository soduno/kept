import type {
  Availability,
  AvailabilityQuery,
  BookingDay,
  BookingDayQuery,
  BookingDto,
  BookingQuote,
  BookingQuoteBody,
  CreateBookingBody,
} from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";
import { queryString } from "@/lib/api/query-string";

export function fetchBookingDay(client: ApiClient, query: BookingDayQuery): Promise<BookingDay> {
  return client.get(`/bookings/day${queryString(query)}`);
}

export function fetchAvailability(
  client: ApiClient,
  query: AvailabilityQuery,
): Promise<Availability> {
  return client.get(`/bookings/availability${queryString(query)}`);
}

export function quoteBooking(client: ApiClient, body: BookingQuoteBody): Promise<BookingQuote> {
  return client.post("/bookings/quote", body);
}

export function createBooking(client: ApiClient, body: CreateBookingBody): Promise<BookingDto> {
  return client.post("/bookings", body);
}
