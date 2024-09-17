"use client";

import type { IntegrationProvider } from "@kept/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { startIntegrationConnect } from "@/lib/api/integrations/integrations.api";

/** Sends the browser to the provider to grant access; it comes back to the integrations page. */
export function useStartIntegrationConnect() {
  const client = useApi();

  return useMutation({
    mutationFn: (provider: IntegrationProvider) => startIntegrationConnect(client, provider),
    onSuccess: ({ url }) => window.location.assign(url),
  });
}
