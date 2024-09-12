"use client";

import type { IntegrationProvider } from "@kept/contracts";
import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { useIntegrationGrant } from "@/hooks/integrations/use-integration-grant";
import "@/scss/components/integrations/integration-grant.scss";

interface IntegrationGrantProps {
  provider: IntegrationProvider;
  returnedError: string | null;
}

export function IntegrationGrant({ provider, returnedError }: IntegrationGrantProps) {
  const { name, connect, busy, connectLabel, error } = useIntegrationGrant(provider, returnedError);

  return (
    <div className="integration_grant">
      <p className="integration_grant_text">
        Log ind hos {name} og giv Kept adgang. Fakturaer, kunder og produkter synkroniseres derefter
        automatisk.
      </p>
      <FormError message={error} />
      <ActionButton tone="primary" onClick={connect} busy={busy}>
        {connectLabel}
      </ActionButton>
    </div>
  );
}
