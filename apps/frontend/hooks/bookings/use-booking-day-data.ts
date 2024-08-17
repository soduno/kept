"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchBookingDay } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";

/** One day's resources and bookings; the previous day stays on screen while the next loads. */
export function useBookingDayData(date: string) {
  const client = useApi();

  return useQuery({
    queryKey: bookingKeys.day(date),
    queryFn: () => fetchBookingDay(client, { date }),
    placeholderData: keepPreviousData,
  });
}
