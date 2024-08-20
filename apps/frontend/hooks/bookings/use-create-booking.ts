"use client";

import type { CreateBookingBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createBooking } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";
import { customerKeys } from "@/lib/api/customers/customers.keys";
import { navigationKeys } from "@/lib/api/navigation/navigation.keys";

/** Not optimistic: the server can refuse the booking for an overlap. */
export function useCreateBooking() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateBookingBody) => createBooking(client, body),
    onSuccess: (_booking, body) => {
      void queryClient.invalidateQueries({ queryKey: bookingKeys.all });
      void queryClient.invalidateQueries({ queryKey: customerKeys.detail(body.customerId) });
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: navigationKeys.all });
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: bookingKeys.all });
    },
  });
}
