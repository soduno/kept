"use client";

import type { ConnectDineroBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { connectDinero } from "@/lib/api/integrations/integrations.api";
import { storeIntegration } from "@/lib/integrations/store-integration";

export function useConnectDinero() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: ConnectDineroBody) => connectDinero(client, body),
    onSuccess: (integration) => storeIntegration(queryClient, integration),
  });
}
