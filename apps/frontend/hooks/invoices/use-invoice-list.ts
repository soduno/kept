"use client";

import type { InvoiceFilter } from "@kept/contracts";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchInvoices } from "@/lib/api/invoices/invoices.api";
import { invoiceKeys } from "@/lib/api/invoices/invoices.keys";

/** The invoice list, a page at a time; the previous results stay while a search loads. */
export function useInvoiceList(search: string, status: InvoiceFilter | undefined) {
  const client = useApi();
  const query = { search, status };

  return useInfiniteQuery({
    queryKey: invoiceKeys.list(query),
    queryFn: ({ pageParam }) => fetchInvoices(client, { ...query, cursor: pageParam || undefined }),
    initialPageParam: "",
    getNextPageParam: (page) => page.nextCursor,
    placeholderData: keepPreviousData,
  });
}
