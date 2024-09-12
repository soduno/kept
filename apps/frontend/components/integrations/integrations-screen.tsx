"use client";

import { IntegrationSettings } from "@/components/integrations/integration-settings";
import { IntegrationTile } from "@/components/integrations/integration-tile";
import { SyncLog } from "@/components/integrations/sync-log";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { useIntegrations } from "@/hooks/integrations/use-integrations";
import type { IntegrationsSearchParams } from "@/types/integrations";
import "@/scss/components/integrations/integrations-screen.scss";

export function IntegrationsScreen({ searchParams }: { searchParams: IntegrationsSearchParams }) {
  const integrations = useIntegrations(searchParams);

  return (
    <>
      <PageHeader
        title="Integrationer"
        subtitle="Forbind Kept med dit regnskab, betaling og kalender."
      />
      <div className="integrations_screen">
        <div className="integrations_screen_main">
          <h2 className="integrations_screen_group">Regnskab</h2>
          <div className="integrations_screen_grid">
            {integrations.accounting.map((integration) => (
              <button
                key={integration.provider}
                className="integrations_screen_card"
                type="button"
                aria-pressed={integration.selected}
                onClick={() => integrations.pick(integration.provider)}
              >
                <IntegrationTile
                  provider={integration.provider}
                  name={integration.name}
                  monogram={integration.monogram}
                  description={integration.description}
                  end={
                    integration.status && (
                      <StatusPill tone={integration.status.tone}>
                        {integration.status.label}
                      </StatusPill>
                    )
                  }
                />
              </button>
            ))}
          </div>
          <h2 className="integrations_screen_group">Betaling og kalender</h2>
          <div className="integrations_screen_grid">
            {integrations.others.map((integration) => (
              <div key={integration.provider} className="integrations_screen_card">
                <IntegrationTile
                  provider={integration.provider}
                  name={integration.name}
                  monogram={integration.monogram}
                  description={integration.description}
                  end={
                    integration.status && (
                      <StatusPill tone={integration.status.tone}>
                        {integration.status.label}
                      </StatusPill>
                    )
                  }
                />
              </div>
            ))}
          </div>
          <h2 className="integrations_screen_group">Synkroniseringslog</h2>
          {!integrations.syncLogLoading && (
            <SyncLog entries={integrations.syncLog} onFix={integrations.pick} />
          )}
        </div>
        <IntegrationSettings
          key={integrations.selected}
          provider={integrations.selected}
          connectError={integrations.connectError}
        />
      </div>
    </>
  );
}
