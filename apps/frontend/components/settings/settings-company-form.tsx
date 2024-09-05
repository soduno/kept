"use client";

import type { OrganizationDto } from "@kept/contracts";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { Panel } from "@/components/ui/panel";
import { useSettingsCompanyForm } from "@/hooks/settings/use-settings-company-form";
import "@/scss/components/settings/settings-company.scss";

export function SettingsCompanyForm({ organization }: { organization: OrganizationDto }) {
  const company = useSettingsCompanyForm(organization);

  return (
    <form id={company.formId} className="settings_form" onSubmit={company.submit}>
      <Panel title="Virksomhed" size="roomy">
        <div className="settings_grid" data-columns="2">
          <FormField id="company-name" label="Firmanavn">
            <input
              id="company-name"
              className="form_field_control"
              required
              placeholder="[DIT FIRMANAVN]"
              value={company.values.name}
              onChange={(event) => company.change("name", event.target.value)}
            />
          </FormField>
          <FormField id="company-cvr" label="CVR-nummer">
            <input
              id="company-cvr"
              className="form_field_control"
              inputMode="numeric"
              maxLength={8}
              placeholder="12345678"
              value={company.values.cvr}
              onChange={(event) => company.change("cvr", event.target.value)}
            />
          </FormField>
          <FormField id="company-address" label="Adresse">
            <input
              id="company-address"
              className="form_field_control"
              placeholder="Gade og nr."
              value={company.values.address}
              onChange={(event) => company.change("address", event.target.value)}
            />
          </FormField>
          <FormField id="company-city" label="Postnr. og by">
            <input
              id="company-city"
              className="form_field_control"
              placeholder="8000 Aarhus C"
              value={company.values.postalCity}
              onChange={(event) => company.change("postalCity", event.target.value)}
            />
          </FormField>
        </div>
        <div className="settings_company_logo">Upload logo til fakturaer og bookingside</div>
      </Panel>
      <Panel title="Fakturering" size="roomy">
        <div className="settings_grid" data-columns="2">
          <FormField id="company-next-number" label="Næste fakturanummer">
            <input
              id="company-next-number"
              className="form_field_control"
              readOnly
              value={company.nextInvoiceNumber}
            />
          </FormField>
          <FormField id="company-terms" label="Standard betalingsbetingelser">
            <select
              id="company-terms"
              className="form_field_control"
              value={company.values.defaultPaymentTerms}
              onChange={(event) => company.chooseTerms(event.target.value)}
            >
              {company.termOptions.map((terms) => (
                <option key={terms.value} value={terms.value}>
                  {terms.label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="company-registration" label="Reg.nr.">
            <input
              id="company-registration"
              className="form_field_control"
              inputMode="numeric"
              maxLength={4}
              placeholder="0000"
              value={company.values.bankRegNumber}
              onChange={(event) => company.change("bankRegNumber", event.target.value)}
            />
          </FormField>
          <FormField id="company-account" label="Kontonr.">
            <input
              id="company-account"
              className="form_field_control"
              inputMode="numeric"
              maxLength={10}
              placeholder="0000000000"
              value={company.values.bankAccountNumber}
              onChange={(event) => company.change("bankAccountNumber", event.target.value)}
            />
          </FormField>
        </div>
        <FormError message={company.error} />
        {company.saved && <p className="settings_saved">{company.saved}</p>}
      </Panel>
    </form>
  );
}
