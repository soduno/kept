"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchCustomer } from "@/lib/api/customers/customers.api";
import { customerKeys } from "@/lib/api/customers/customers.keys";

export function useCustomerDetail(customerId: string | null) {
  const client = useApi();

  return useQuery({
    queryKey: customerKeys.detail(customerId ?? ""),
    queryFn: () => fetchCustomer(client, customerId ?? ""),
    enabled: customerId !== null,
  });
}
