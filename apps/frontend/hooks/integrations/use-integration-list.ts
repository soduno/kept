"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchIntegrations } from "@/lib/api/integrations/integrations.api";
import { integrationKeys } from "@/lib/api/integrations/integrations.keys";

export function useIntegrationList() {
  const client = useApi();

  return useQuery({
    queryKey: integrationKeys.lists(),
    queryFn: () => fetchIntegrations(client),
  });
}
