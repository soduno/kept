"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchInvoice } from "@/lib/api/invoices/invoices.api";
import { invoiceKeys } from "@/lib/api/invoices/invoices.keys";

export function useInvoiceDetail(invoiceId: string) {
  const client = useApi();

  return useQuery({
    queryKey: invoiceKeys.detail(invoiceId),
    queryFn: () => fetchInvoice(client, invoiceId),
  });
}
