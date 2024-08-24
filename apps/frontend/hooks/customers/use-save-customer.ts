"use client";

import type { CreateCustomerBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createCustomer, updateCustomer } from "@/lib/api/customers/customers.api";
import { customerKeys } from "@/lib/api/customers/customers.keys";

/** Creates a customer, or updates one when `customerId` is given. */
export function useSaveCustomer() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ customerId, body }: { customerId: string | null; body: CreateCustomerBody }) =>
      customerId ? updateCustomer(client, customerId, body) : createCustomer(client, body),
    onSuccess: (customer) => {
      queryClient.setQueryData(customerKeys.detail(customer.id), customer);
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: customerKeys.summary() });
      void queryClient.invalidateQueries({ queryKey: customerKeys.options() });
    },
  });
}
