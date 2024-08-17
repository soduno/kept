"use client";

import type { AvailabilityQuery } from "@kept/contracts";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AVAILABILITY_DEBOUNCE_MS } from "@/constants/bookings/bookings.constants";
import { useApi } from "@/hooks/api/use-api";
import { useSettled } from "@/hooks/dom/use-settled";
import { fetchAvailability } from "@/lib/api/bookings/bookings.api";
import { bookingKeys } from "@/lib/api/bookings/bookings.keys";

/** Whether the slot is free, asked once the pickers have settled. */
export function useAvailability(query: AvailabilityQuery | null) {
  const client = useApi();
  const settled = useSettled(query, AVAILABILITY_DEBOUNCE_MS);

  return useQuery({
    queryKey: bookingKeys.availability(query),
    queryFn: () => (query ? fetchAvailability(client, query) : null),
    enabled: query !== null && settled,
    placeholderData: keepPreviousData,
  });
}
