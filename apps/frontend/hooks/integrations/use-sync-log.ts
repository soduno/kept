"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchSyncLog } from "@/lib/api/integrations/integrations.api";
import { integrationKeys } from "@/lib/api/integrations/integrations.keys";

export function useSyncLog() {
  const client = useApi();

  return useQuery({
    queryKey: integrationKeys.syncLog(),
    queryFn: () => fetchSyncLog(client),
  });
}
