"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchInvoiceProductOptions } from "@/lib/api/products/products.api";
import { productKeys } from "@/lib/api/products/products.keys";

export function useInvoiceProductOptions() {
  const client = useApi();

  return useQuery({
    queryKey: productKeys.invoiceOptions(),
    queryFn: () => fetchInvoiceProductOptions(client),
  });
}
