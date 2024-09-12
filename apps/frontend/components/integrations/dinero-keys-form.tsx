"use client";

import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { useDineroKeysForm } from "@/hooks/integrations/use-dinero-keys-form";
import "@/scss/components/integrations/dinero-keys-form.scss";

export function DineroKeysForm() {
  const { keys, change, submit, busy, submitLabel, error } = useDineroKeysForm();

  return (
    <form className="dinero_keys_form" onSubmit={submit}>
      <p className="dinero_keys_form_text">
        Opret en personlig integration i Dinero under Integrationer › Se og opret API-nøgler (kræver
        Pro eller Total), og indsæt nøglerne her. Kept tester dem, før de gemmes.
      </p>
      <FormField id="dinero-client-id" label="Client ID">
        <input
          id="dinero-client-id"
          className="form_field_control"
          autoComplete="off"
          required
          value={keys.clientId}
          onChange={(event) => change("clientId", event.target.value)}
        />
      </FormField>
      <FormField id="dinero-client-secret" label="Client Secret">
        <input
          id="dinero-client-secret"
          className="form_field_control"
          type="password"
          autoComplete="off"
          required
          value={keys.clientSecret}
          onChange={(event) => change("clientSecret", event.target.value)}
        />
      </FormField>
      <FormField id="dinero-api-key" label="API-nøgle">
        <input
          id="dinero-api-key"
          className="form_field_control"
          type="password"
          autoComplete="off"
          required
          value={keys.apiKey}
          onChange={(event) => change("apiKey", event.target.value)}
        />
      </FormField>
      <FormError message={error} />
      <ActionButton tone="primary" type="submit" busy={busy}>
        {submitLabel}
      </ActionButton>
    </form>
  );
}
