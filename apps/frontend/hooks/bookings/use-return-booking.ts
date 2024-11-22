"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { returnBooking } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";

/** Registers that a rental came back; the overview and the booking refetch afterwards. */
export function useReturnBooking() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => returnBooking(client, bookingId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}
