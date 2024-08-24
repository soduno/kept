"use client";

import type { CustomerFilter } from "@kept/contracts";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchCustomers } from "@/lib/api/customers/customers.api";
import { customerKeys } from "@/lib/api/customers/customers.keys";

/** The customer list, a page at a time; the previous results stay while a search loads. */
export function useCustomerList(search: string, kind: CustomerFilter | undefined) {
  const client = useApi();
  const query = { search, kind };

  return useInfiniteQuery({
    queryKey: customerKeys.list(query),
    queryFn: ({ pageParam }) =>
      fetchCustomers(client, { ...query, cursor: pageParam || undefined }),
    initialPageParam: "",
    getNextPageParam: (page) => page.nextCursor,
    placeholderData: keepPreviousData,
  });
}
