"use client";

import type { IntegrationDetailDto, IntegrationSettings } from "@kept/contracts";
import { type FormEvent, useState } from "react";
import { NUMBERING_OPTIONS, SYNC_OPTIONS } from "@/constants/integrations/integrations.constants";
import { useDisconnectIntegration } from "@/hooks/integrations/use-disconnect-integration";
import { useSaveIntegrationSettings } from "@/hooks/integrations/use-save-integration-settings";
import { useSyncIntegration } from "@/hooks/integrations/use-sync-integration";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { formatShortDateTime } from "@/lib/format/date-time";
import type { SyncOptionKey } from "@/types/integrations";

function lastSync(integration: IntegrationDetailDto): string {
  const when = integration.lastSyncedAt
    ? `Sidst synkroniseret ${formatShortDateTime(integration.lastSyncedAt)}`
    : "Ikke synkroniseret endnu";
  return integration.accountLabel ? `${when} · ${integration.accountLabel}` : when;
}

/** The settings of a connected integration, saved together; sync and disconnect act at once. */
export function useIntegrationSettingsForm(integration: IntegrationDetailDto) {
  const [settings, setSettings] = useState<IntegrationSettings>(integration.settings);
  const save = useSaveIntegrationSettings();
  const sync = useSyncIntegration();
  const disconnect = useDisconnectIntegration();
  const provider = integration.provider;
  const failed = save.error ?? sync.error ?? disconnect.error;

  function choose(field: "salesAccountId" | "vatCodeId", value: string) {
    setSettings((current) => ({ ...current, [field]: value }));
  }

  function chooseNumbering(value: string) {
    const numbering = NUMBERING_OPTIONS.find((option) => option.value === value);
    if (numbering) setSettings((current) => ({ ...current, numbering: numbering.value }));
  }

  function toggle(key: SyncOptionKey, on: boolean) {
    setSettings((current) => ({ ...current, [key]: on }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate({ provider, settings });
  }

  return {
    lastSync: lastSync(integration),
    keyHint: integration.keyHint && `API-nøgle ••••${integration.keyHint}`,
    settings,
    salesAccounts: integration.salesAccounts,
    vatCodes: integration.vatCodes,
    numberingOptions: NUMBERING_OPTIONS,
    syncOptions: SYNC_OPTIONS.map((option) => ({ ...option, on: settings[option.key] })),
    choose,
    chooseNumbering,
    toggle,
    submit,
    saving: save.isPending,
    saveLabel: save.isPending ? "Gemmer…" : "Gem",
    syncNow: () => sync.mutate(provider),
    syncing: sync.isPending,
    syncLabel: sync.isPending ? "Synkroniserer…" : "Synkronisér nu",
    disconnect: () => disconnect.mutate(provider),
    disconnecting: disconnect.isPending,
    error: failed && apiErrorMessage(failed),
  };
}
