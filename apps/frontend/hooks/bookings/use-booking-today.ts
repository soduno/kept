"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchBookingToday } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";

/** Today's hand-outs, returns and what needs attention. */
export function useBookingToday() {
  const client = useApi();

  return useQuery({
    queryKey: bookingKeys.today(),
    queryFn: () => fetchBookingToday(client),
  });
}
