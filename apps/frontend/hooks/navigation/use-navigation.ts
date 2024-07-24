"use client";

import { useQuery } from "@tanstack/react-query";
import { NAVIGATION_REFETCH_MS } from "@/constants/navigation/navigation.constants";
import { useApi } from "@/hooks/api/use-api";
import { fetchNavigation } from "@/lib/api/navigation/navigation.api";
import { navigationKeys } from "@/lib/api/navigation/navigation.keys";

/** The rail's counts and next booking; refetched each minute so "om 25 min" keeps up. */
export function useNavigation() {
  const client = useApi();

  return useQuery({
    queryKey: navigationKeys.all,
    queryFn: () => fetchNavigation(client),
    refetchInterval: NAVIGATION_REFETCH_MS,
  });
}
