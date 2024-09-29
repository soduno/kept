"use client";

import type { CreateResourceTypeBody, ResourceTypeDto } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createResourceType } from "@/lib/api/resource-types/resource-types.api";
import { resourceTypeKeys } from "@/lib/api/resource-types/resource-types.keys";

export function useCreateResourceType() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateResourceTypeBody) => createResourceType(client, body),
    onSuccess: (created) => {
      queryClient.setQueryData<ResourceTypeDto[]>(resourceTypeKeys.lists(), (types = []) => [
        ...types,
        created,
      ]);
    },
  });
}
