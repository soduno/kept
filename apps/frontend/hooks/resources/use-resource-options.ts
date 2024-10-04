"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchResourceOptions } from "@/lib/api/resources/resources.api";
import { resourceKeys } from "@/lib/api/resources/resources.keys";

export function useResourceOptions() {
  const client = useApi();

  return useQuery({
    queryKey: resourceKeys.options(),
    queryFn: () => fetchResourceOptions(client),
  });
}
