"use client";

import type { IntegrationProvider } from "@kept/contracts";
import { INTEGRATION_PRESENTATION } from "@/constants/integrations/integrations.constants";
import { useStartIntegrationConnect } from "@/hooks/integrations/use-start-integration-connect";
import { apiErrorMessage } from "@/lib/api/api-error-message";

/** Connecting by granting access at the provider; `returnedError` is why the last try failed. */
export function useIntegrationGrant(provider: IntegrationProvider, returnedError: string | null) {
  const start = useStartIntegrationConnect();
  const name = INTEGRATION_PRESENTATION[provider].name;

  return {
    name,
    connect: () => start.mutate(provider),
    busy: start.isPending || start.isSuccess,
    connectLabel: start.isPending || start.isSuccess ? "Åbner…" : `Forbind ${name}`,
    error: start.error ? apiErrorMessage(start.error) : returnedError,
  };
}
