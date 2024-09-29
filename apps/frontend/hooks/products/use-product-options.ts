"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchProductOptions } from "@/lib/api/products/products.api";
import { productKeys } from "@/lib/api/products/products.keys";

export function useProductOptions() {
  const client = useApi();

  return useQuery({
    queryKey: productKeys.options(),
    queryFn: () => fetchProductOptions(client),
  });
}
