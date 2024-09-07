"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchSessions } from "@/lib/api/auth/auth.api";
import { authKeys } from "@/lib/api/auth/auth.keys";

export function useSessions() {
  const client = useApi();

  return useQuery({
    queryKey: authKeys.sessions(),
    queryFn: () => fetchSessions(client),
  });
}
