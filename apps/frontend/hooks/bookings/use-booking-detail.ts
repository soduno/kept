"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchBooking } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";

export function useBookingDetail(bookingId: string) {
  const client = useApi();

  return useQuery({
    queryKey: bookingKeys.detail(bookingId),
    queryFn: () => fetchBooking(client, bookingId),
  });
}
