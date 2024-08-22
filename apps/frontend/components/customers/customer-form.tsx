"use client";

import type { CustomerDto } from "@kept/contracts";
import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { useCustomerForm } from "@/hooks/customers/use-customer-form";
import "@/scss/components/customers/customer-form.scss";

interface CustomerFormProps {
  customer: CustomerDto | null;
  onSaved: (customerId: string) => void;
  onCancel: () => void;
}

export function CustomerForm({ customer, onSaved, onCancel }: CustomerFormProps) {
  const {
    title,
    values,
    change,
    showBusinessFields,
    kinds,
    paymentTerms,
    busy,
    submitLabel,
    error,
    submit,
  } = useCustomerForm(customer, onSaved);

  return (
    <aside className="customer_form" aria-label={title}>
      <form className="customer_form_panel" onSubmit={submit}>
        <h2 className="customer_form_heading">{title}</h2>
        <FormField id="customer-name" label="Navn">
          <input
            id="customer-name"
            className="form_field_control"
            required
            value={values.name}
            onChange={(event) => change("name", event.target.value)}
          />
        </FormField>
        <div className="customer_form_pair">
          <FormField id="customer-kind" label="Type">
            <select
              id="customer-kind"
              className="form_field_control"
              value={values.kind}
              onChange={(event) => change("kind", event.target.value)}
            >
              {kinds.map((kind) => (
                <option key={kind.value} value={kind.value}>
                  {kind.label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="customer-terms" label="Betalingsbetingelser">
            <select
              id="customer-terms"
              className="form_field_control"
              value={values.paymentTerms}
              onChange={(event) => change("paymentTerms", event.target.value)}
            >
              {paymentTerms.map((terms) => (
                <option key={terms.value} value={terms.value}>
                  {terms.label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <div className="customer_form_pair">
          <FormField id="customer-email" label="E-mail">
            <input
              id="customer-email"
              className="form_field_control"
              type="email"
              value={values.email}
              onChange={(event) => change("email", event.target.value)}
            />
          </FormField>
          <FormField id="customer-phone" label="Telefon">
            <input
              id="customer-phone"
              className="form_field_control"
              type="tel"
              value={values.phone}
              onChange={(event) => change("phone", event.target.value)}
            />
          </FormField>
        </div>
        <div className="customer_form_pair">
          <FormField id="customer-address" label="Adresse">
            <input
              id="customer-address"
              className="form_field_control"
              value={values.address}
              onChange={(event) => change("address", event.target.value)}
            />
          </FormField>
          <FormField id="customer-city" label="Postnr. og by">
            <input
              id="customer-city"
              className="form_field_control"
              value={values.postalCity}
              onChange={(event) => change("postalCity", event.target.value)}
            />
          </FormField>
        </div>
        {showBusinessFields && (
          <div className="customer_form_pair">
            <FormField id="customer-cvr" label="CVR">
              <input
                id="customer-cvr"
                className="form_field_control"
                inputMode="numeric"
                maxLength={8}
                value={values.cvr}
                onChange={(event) => change("cvr", event.target.value)}
              />
            </FormField>
            <FormField id="customer-ean" label="EAN (e-faktura)">
              <input
                id="customer-ean"
                className="form_field_control"
                inputMode="numeric"
                maxLength={13}
                value={values.ean}
                onChange={(event) => change("ean", event.target.value)}
              />
            </FormField>
          </div>
        )}
        <FormError message={error} />
        <div className="customer_form_actions">
          <ActionButton tone="quiet" onClick={onCancel}>
            Annullér
          </ActionButton>
          <ActionButton tone="primary" type="submit" busy={busy}>
            {submitLabel}
          </ActionButton>
        </div>
      </form>
    </aside>
  );
}
