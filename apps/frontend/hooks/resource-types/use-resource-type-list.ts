"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchResourceTypes } from "@/lib/api/resource-types/resource-types.api";
import { resourceTypeKeys } from "@/lib/api/resource-types/resource-types.keys";

export function useResourceTypeList() {
  const client = useApi();

  return useQuery({
    queryKey: resourceTypeKeys.lists(),
    queryFn: () => fetchResourceTypes(client),
  });
}
