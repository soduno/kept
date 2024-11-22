import type {
  BookingDetailDto,
  BookingDto,
  BookingPeriod,
  BookingPeriodQuery,
  BookingQuote,
  BookingQuoteBody,
  BookingToday,
  CreateBookingBody,
} from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";
import { queryString } from "@/lib/api/query-string";

export function fetchBookingPeriod(
  client: ApiClient,
  query: BookingPeriodQuery,
): Promise<BookingPeriod> {
  return client.get(`/bookings/period${queryString(query)}`);
}

export function fetchBookingToday(client: ApiClient): Promise<BookingToday> {
  return client.get("/bookings/today");
}

export function quoteBooking(client: ApiClient, body: BookingQuoteBody): Promise<BookingQuote> {
  return client.post("/bookings/quote", body);
}

export function createBooking(client: ApiClient, body: CreateBookingBody): Promise<BookingDto> {
  return client.post("/bookings", body);
}

export function fetchBooking(client: ApiClient, id: string): Promise<BookingDetailDto> {
  return client.get(`/bookings/${id}`);
}

export function cancelBooking(client: ApiClient, id: string): Promise<void> {
  return client.send("POST", `/bookings/${id}/cancel`);
}

export function returnBooking(client: ApiClient, id: string): Promise<void> {
  return client.send("POST", `/bookings/${id}/return`);
}
