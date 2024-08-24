"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchCustomersSummary } from "@/lib/api/customers/customers.api";
import { customerKeys } from "@/lib/api/customers/customers.keys";

export function useCustomersSummary() {
  const client = useApi();

  return useQuery({
    queryKey: customerKeys.summary(),
    queryFn: () => fetchCustomersSummary(client),
  });
}
