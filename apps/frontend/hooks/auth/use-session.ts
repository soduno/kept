"use client";

import type { MeDto } from "@kept/contracts";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchMe } from "@/lib/api/auth/auth.api";
import { authKeys } from "@/lib/api/auth/auth.keys";

/** The signed-in user; after a reload the refresh cookie restores the session. */
export function useSession<Selected = MeDto>(select?: (me: MeDto) => Selected) {
  const client = useApi();

  return useQuery({
    queryKey: authKeys.me(),
    queryFn: () => fetchMe(client),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
    select,
  });
}
