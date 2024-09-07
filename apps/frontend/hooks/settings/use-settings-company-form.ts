"use client";

import type { OrganizationDto } from "@kept/contracts";
import { type FormEvent, useState } from "react";
import { PAYMENT_TERM_OPTIONS } from "@/constants/customers/customers.constants";
import { SAVED, SETTINGS_FORM_ID } from "@/constants/settings/settings.constants";
import { useNextInvoiceNumber } from "@/hooks/invoices/use-next-invoice-number";
import { useUpdateOrganization } from "@/hooks/settings/use-update-organization";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import type { CompanyFormValues } from "@/types/settings";

function formValues(organization: OrganizationDto): CompanyFormValues {
  return {
    name: organization.name,
    cvr: organization.cvr ?? "",
    address: organization.address ?? "",
    postalCity: organization.postalCity ?? "",
    bankRegNumber: organization.bankRegNumber ?? "",
    bankAccountNumber: organization.bankAccountNumber ?? "",
    defaultPaymentTerms: organization.defaultPaymentTerms,
  };
}

/** The whole company is saved at once; the invoice e-mail isn't on this tab and is kept as is. */
export function useSettingsCompanyForm(organization: OrganizationDto) {
  const [values, setValues] = useState(() => formValues(organization));
  const update = useUpdateOrganization();
  const nextNumber = useNextInvoiceNumber().data;

  function change(field: Exclude<keyof CompanyFormValues, "defaultPaymentTerms">, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function chooseTerms(value: string) {
    const terms = PAYMENT_TERM_OPTIONS.find((option) => option.value === value);
    if (terms) setValues((current) => ({ ...current, defaultPaymentTerms: terms.value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    update.mutate({ ...values, invoiceEmail: organization.invoiceEmail });
  }

  return {
    formId: SETTINGS_FORM_ID,
    values,
    nextInvoiceNumber: nextNumber?.number ?? "",
    termOptions: PAYMENT_TERM_OPTIONS,
    change,
    chooseTerms,
    submit,
    error: update.error && apiErrorMessage(update.error),
    saved: update.isSuccess ? SAVED : null,
  };
}
