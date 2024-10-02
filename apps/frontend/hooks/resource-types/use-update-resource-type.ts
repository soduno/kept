"use client";

import type { ResourceTypeDto, UpdateResourceTypeBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { updateResourceType } from "@/lib/api/resource-types/resource-types.api";
import { resourceTypeKeys } from "@/lib/api/resource-types/resource-types.keys";

export function useUpdateResourceType() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateResourceTypeBody }) =>
      updateResourceType(client, id, body),
    onSuccess: (updated) => {
      queryClient.setQueryData<ResourceTypeDto[]>(resourceTypeKeys.lists(), (types = []) =>
        types.map((type) => (type.id === updated.id ? updated : type)),
      );
    },
  });
}
