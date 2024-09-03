"use client";

import type { IntegrationDetailDto } from "@kept/contracts";
import { Checkbox } from "@/components/auth/checkbox";
import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { useIntegrationSettingsForm } from "@/hooks/integrations/use-integration-settings-form";
import "@/scss/components/integrations/integration-settings-form.scss";

export function IntegrationSettingsForm({ integration }: { integration: IntegrationDetailDto }) {
  const form = useIntegrationSettingsForm(integration);

  return (
    <form className="integration_settings_form" onSubmit={form.submit}>
      <p className="integration_settings_form_sync">{form.lastSync}</p>
      {form.keyHint && <p className="integration_settings_form_sync">{form.keyHint}</p>}
      <FormField id="integration-account" label="Salgskonto">
        <select
          id="integration-account"
          className="form_field_control"
          value={form.settings.salesAccountId}
          onChange={(event) => form.choose("salesAccountId", event.target.value)}
        >
          <option value="">Vælg salgskonto</option>
          {form.salesAccounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="integration-vat" label="Momskode">
        <select
          id="integration-vat"
          className="form_field_control"
          value={form.settings.vatCodeId}
          onChange={(event) => form.choose("vatCodeId", event.target.value)}
        >
          <option value="">Vælg momskode</option>
          {form.vatCodes.map((code) => (
            <option key={code.id} value={code.id}>
              {code.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="integration-numbering" label="Fakturanummerering">
        <select
          id="integration-numbering"
          className="form_field_control"
          value={form.settings.numbering}
          onChange={(event) => form.chooseNumbering(event.target.value)}
        >
          {form.numberingOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>
      <div className="integration_settings_form_options">
        {form.syncOptions.map((option) => (
          <Checkbox
            key={option.key}
            name={option.key}
            checked={option.on}
            onChange={(on) => form.toggle(option.key, on)}
          >
            {option.label}
          </Checkbox>
        ))}
      </div>
      <FormError message={form.error} />
      <div className="integration_settings_form_actions">
        <ActionButton tone="primary" type="submit" busy={form.saving}>
          {form.saveLabel}
        </ActionButton>
        <ActionButton tone="quiet" onClick={form.syncNow} busy={form.syncing}>
          {form.syncLabel}
        </ActionButton>
        <ActionButton tone="danger" onClick={form.disconnect} busy={form.disconnecting}>
          Afbryd forbindelse
        </ActionButton>
      </div>
    </form>
  );
}
