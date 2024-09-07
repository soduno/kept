"use client";

import type { IntegrationProvider } from "@kept/contracts";
import { INTEGRATION_PRESENTATION } from "@/constants/integrations/integrations.constants";
import { useIntegrationDetail } from "@/hooks/integrations/use-integration-detail";
import { integrationStatus } from "@/lib/integrations/integration-status";

/** Which body the selected integration's panel shows: its settings, or how to connect it. */
export function useIntegrationSettings(provider: IntegrationProvider) {
  const detail = useIntegrationDetail(provider);
  const integration = detail.data;

  function body() {
    if (!integration) return "loading";
    if (integration.connected) return "settings";
    if (integration.connectionMethod === "keys") return "keys";
    if (integration.connectionMethod === "grant") return "grant";
    return "unavailable";
  }

  return {
    name: INTEGRATION_PRESENTATION[provider].name,
    status: integration && integrationStatus(integration),
    body: body(),
    integration,
  };
}
