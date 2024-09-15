"use client";

import type { IntegrationProvider } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { disconnectIntegration } from "@/lib/api/integrations/integrations.api";
import { integrationKeys } from "@/lib/api/integrations/integrations.keys";

/** Disconnects the provider; the server deletes its stored keys with it. */
export function useDisconnectIntegration() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (provider: IntegrationProvider) => disconnectIntegration(client, provider),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: integrationKeys.all }),
  });
}
