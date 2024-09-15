"use client";

import {
  INTEGRATION_PROVIDERS,
  type IntegrationDto,
  type IntegrationProvider,
} from "@kept/contracts";
import { use, useState } from "react";
import { API_ERROR_FALLBACK } from "@/constants/api/api.constants";
import {
  CONNECT_ERROR_MESSAGES,
  INITIAL_PROVIDER,
  INTEGRATION_PRESENTATION,
} from "@/constants/integrations/integrations.constants";
import { useIntegrationList } from "@/hooks/integrations/use-integration-list";
import { useSyncLog } from "@/hooks/integrations/use-sync-log";
import { integrationStatus } from "@/lib/integrations/integration-status";
import { syncLogLine } from "@/lib/integrations/sync-log-line";
import type { IntegrationsSearchParams } from "@/types/integrations";

function returnedProvider(value: string | string[] | undefined): IntegrationProvider | null {
  return INTEGRATION_PROVIDERS.find((provider) => provider === value) ?? null;
}

function connectErrorMessage(error: string | string[] | undefined): string | null {
  if (typeof error !== "string") return null;
  return CONNECT_ERROR_MESSAGES[error] ?? API_ERROR_FALLBACK;
}

function tile(provider: IntegrationProvider, integration: IntegrationDto | undefined) {
  return {
    provider,
    ...INTEGRATION_PRESENTATION[provider],
    status: integration && integrationStatus(integration),
  };
}

/** A provider that sent the browser back here (`?provider=&error=`) opens selected. */
export function useIntegrations(searchParams: IntegrationsSearchParams) {
  const query = use(searchParams);
  const returned = returnedProvider(query.provider);
  const [selected, setSelected] = useState(returned ?? INITIAL_PROVIDER);
  const integrations = useIntegrationList();
  const syncLog = useSyncLog();

  const tiles = INTEGRATION_PROVIDERS.map((provider) =>
    tile(
      provider,
      integrations.data?.find((integration) => integration.provider === provider),
    ),
  );

  return {
    accounting: tiles
      .filter((integration) => integration.group === "accounting")
      .map((integration) => ({ ...integration, selected: integration.provider === selected })),
    others: tiles.filter((integration) => integration.group === "other"),
    pick: setSelected,
    selected,
    connectError: selected === returned ? connectErrorMessage(query.error) : null,
    syncLogLoading: syncLog.isPending,
    syncLog: (syncLog.data ?? []).map((entry) => ({
      ...syncLogLine(entry),
      provider: entry.provider,
    })),
  };
}
