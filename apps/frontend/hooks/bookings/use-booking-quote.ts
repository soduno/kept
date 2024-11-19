"use client";

import type { BookingQuoteBody } from "@kept/contracts";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { QUOTE_DEBOUNCE_MS } from "@/constants/bookings/bookings.constants";
import { useApi } from "@/hooks/api/use-api";
import { useSettled } from "@/hooks/dom/use-settled";
import { quoteBooking } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";

/**
 * The server's price and availability for each line as it stands; a quote changes nothing, so
 * it is a query.
 */
export function useBookingQuote(body: BookingQuoteBody | null) {
  const client = useApi();
  const settled = useSettled(body, QUOTE_DEBOUNCE_MS);

  return useQuery({
    queryKey: bookingKeys.quote(body),
    queryFn: () => (body ? quoteBooking(client, body) : null),
    enabled: body !== null && settled,
    placeholderData: keepPreviousData,
  });
}
