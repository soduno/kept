"use client";

import type { IntegrationProvider } from "@kept/contracts";
import { DineroKeysForm } from "@/components/integrations/dinero-keys-form";
import { IntegrationGrant } from "@/components/integrations/integration-grant";
import { IntegrationSettingsForm } from "@/components/integrations/integration-settings-form";
import { StatusPill } from "@/components/ui/status-pill";
import { useIntegrationSettings } from "@/hooks/integrations/use-integration-settings";
import "@/scss/components/integrations/integration-settings.scss";

interface IntegrationSettingsProps {
  provider: IntegrationProvider;
  /** Why connecting failed, when the provider just sent the browser back. */
  connectError: string | null;
}

export function IntegrationSettings({ provider, connectError }: IntegrationSettingsProps) {
  const { name, status, body, integration } = useIntegrationSettings(provider);

  return (
    <section className="integration_settings" aria-label="Indstillinger for valgt integration">
      <div className="integration_settings_head">
        <h2 className="integration_settings_title">{name}</h2>
        {status && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
      </div>
      {body === "settings" && integration && <IntegrationSettingsForm integration={integration} />}
      {body === "keys" && <DineroKeysForm />}
      {body === "grant" && <IntegrationGrant provider={provider} returnedError={connectError} />}
      {body === "unavailable" && (
        <p className="integration_settings_text">
          Kept kan endnu ikke forbinde til {name}. Vi giver besked, når det er muligt.
        </p>
      )}
    </section>
  );
}
