"use client";

import type { BookingPeriod } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { cancelBooking } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";
import { customerKeys } from "@/lib/api/customers/customers.keys";
import { navigationKeys } from "@/lib/api/navigation/navigation.keys";
import { withoutBooking } from "@/lib/bookings/without-booking";

/** Optimistic: the booking leaves the overview at once and comes back if the server refuses. */
export function useCancelBooking() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => cancelBooking(client, bookingId),
    onMutate: async (bookingId) => {
      await queryClient.cancelQueries({ queryKey: bookingKeys.periods() });
      const previous = queryClient.getQueriesData<BookingPeriod>({
        queryKey: bookingKeys.periods(),
      });
      queryClient.setQueriesData<BookingPeriod>(
        { queryKey: bookingKeys.periods() },
        (period) => period && withoutBooking(period, bookingId),
      );
      return { previous };
    },
    onError: (_error, _bookingId, context) => {
      for (const [queryKey, period] of context?.previous ?? []) {
        queryClient.setQueryData(queryKey, period);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: bookingKeys.all });
      void queryClient.invalidateQueries({ queryKey: customerKeys.all });
      void queryClient.invalidateQueries({ queryKey: navigationKeys.all });
    },
  });
}
