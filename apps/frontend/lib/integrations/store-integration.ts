import type { IntegrationDetailDto } from "@kept/contracts";
import type { QueryClient } from "@tanstack/react-query";
import { integrationKeys } from "@/lib/api/integrations/integrations.keys";

/** Puts the server's integration in the cache and refreshes the tiles and the sync log. */
export function storeIntegration(queryClient: QueryClient, integration: IntegrationDetailDto) {
  queryClient.setQueryData(integrationKeys.detail(integration.provider), integration);
  void queryClient.invalidateQueries({ queryKey: integrationKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: integrationKeys.syncLog() });
}
