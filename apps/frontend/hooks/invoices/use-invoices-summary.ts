"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchInvoicesSummary } from "@/lib/api/invoices/invoices.api";
import { invoiceKeys } from "@/lib/api/invoices/invoices.keys";

export function useInvoicesSummary() {
  const client = useApi();

  return useQuery({
    queryKey: invoiceKeys.summary(),
    queryFn: () => fetchInvoicesSummary(client),
  });
}
