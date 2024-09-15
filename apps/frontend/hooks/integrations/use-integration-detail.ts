"use client";

import type { IntegrationProvider } from "@kept/contracts";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchIntegration } from "@/lib/api/integrations/integrations.api";
import { integrationKeys } from "@/lib/api/integrations/integrations.keys";

export function useIntegrationDetail(provider: IntegrationProvider) {
  const client = useApi();

  return useQuery({
    queryKey: integrationKeys.detail(provider),
    queryFn: () => fetchIntegration(client, provider),
  });
}
