"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchReadyBookings } from "@/lib/api/invoices/invoices.api";
import { invoiceKeys } from "@/lib/api/invoices/invoices.keys";

/** The customer's ended, uninvoiced bookings; nothing until a customer is picked. */
export function useReadyBookings(customerId: string) {
  const client = useApi();

  return useQuery({
    queryKey: invoiceKeys.readyBookings(customerId),
    queryFn: () => fetchReadyBookings(client, { customerId }),
    enabled: customerId !== "",
  });
}
