"use client";

import type { CreateProductBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createProduct } from "@/lib/api/products/products.api";
import { productKeys } from "@/lib/api/products/products.keys";
import { resourceTypeKeys } from "@/lib/api/resource-types/resource-types.keys";
import { resourceKeys } from "@/lib/api/resources/resources.keys";

export function useCreateProduct() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateProductBody) => createProduct(client, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.options() });
      void queryClient.invalidateQueries({ queryKey: resourceKeys.options() });
      void queryClient.invalidateQueries({ queryKey: resourceTypeKeys.lists() });
    },
  });
}
