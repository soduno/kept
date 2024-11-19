"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchBookingPeriod } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";
import type { DateRange } from "@/types/calendar";

/** The bookings over a range of days; the previous range stays on screen while the next loads. */
export function useBookingPeriod(range: DateRange) {
  const client = useApi();

  return useQuery({
    queryKey: bookingKeys.period(range),
    queryFn: () => fetchBookingPeriod(client, range),
    placeholderData: keepPreviousData,
  });
}
