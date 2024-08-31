"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchNextInvoiceNumber } from "@/lib/api/invoices/invoices.api";
import { invoiceKeys } from "@/lib/api/invoices/invoices.keys";

export function useNextInvoiceNumber() {
  const client = useApi();

  return useQuery({
    queryKey: invoiceKeys.nextNumber(),
    queryFn: () => fetchNextInvoiceNumber(client),
  });
}
