"use client";

import type { IntegrationProvider, UpdateIntegrationSettingsBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { saveIntegrationSettings } from "@/lib/api/integrations/integrations.api";
import { storeIntegration } from "@/lib/integrations/store-integration";

export function useSaveIntegrationSettings() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      provider,
      settings,
    }: {
      provider: IntegrationProvider;
      settings: UpdateIntegrationSettingsBody;
    }) => saveIntegrationSettings(client, provider, settings),
    onSuccess: (integration) => storeIntegration(queryClient, integration),
  });
}
