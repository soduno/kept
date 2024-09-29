"use client";

import { ACCOUNTING_SYSTEMS } from "@/constants/products/products.constants";
import { useIntegrationList } from "@/hooks/integrations/use-integration-list";
import type { AccountingChoice } from "@/types/products";

/** The accounting systems with whether each is connected; none counts as connected while loading. */
export function useAccountingChoices(): AccountingChoice[] {
  const integrations = useIntegrationList();
  const connected = new Set(
    integrations.data
      ?.filter((integration) => integration.connected)
      .map((integration) => integration.provider),
  );

  return ACCOUNTING_SYSTEMS.map((system) => ({
    ...system,
    connected: connected.has(system.value),
  }));
}
