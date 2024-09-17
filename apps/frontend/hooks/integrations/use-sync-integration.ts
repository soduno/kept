"use client";

import type { IntegrationProvider } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { syncIntegration } from "@/lib/api/integrations/integrations.api";
import { integrationKeys } from "@/lib/api/integrations/integrations.keys";
import { storeIntegration } from "@/lib/integrations/store-integration";

export function useSyncIntegration() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (provider: IntegrationProvider) => syncIntegration(client, provider),
    onSuccess: (integration) => storeIntegration(queryClient, integration),
    onError: () => void queryClient.invalidateQueries({ queryKey: integrationKeys.syncLog() }),
  });
}
