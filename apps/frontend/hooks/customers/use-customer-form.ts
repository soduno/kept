"use client";

import type { CustomerDto } from "@kept/contracts";
import { type FormEvent, useState } from "react";
import {
  CUSTOMER_KINDS,
  NEW_CUSTOMER_FORM,
  PAYMENT_TERM_OPTIONS,
} from "@/constants/customers/customers.constants";
import { useSaveCustomer } from "@/hooks/customers/use-save-customer";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import type { CustomerFormValues } from "@/types/customers";

function formValues(customer: CustomerDto): CustomerFormValues {
  return {
    name: customer.name,
    kind: customer.kind,
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    address: customer.address ?? "",
    postalCity: customer.postalCity ?? "",
    cvr: customer.cvr ?? "",
    ean: customer.ean ?? "",
    paymentTerms: customer.paymentTerms,
  };
}

/** Creates a customer, or edits `customer`; `onSaved` gets the saved customer's id. */
export function useCustomerForm(customer: CustomerDto | null, onSaved: (id: string) => void) {
  const [values, setValues] = useState(customer ? formValues(customer) : NEW_CUSTOMER_FORM);
  const saveCustomer = useSaveCustomer();
  const isPrivate = values.kind === "private";

  function change(field: keyof CustomerFormValues, value: string) {
    if (field === "kind") {
      const kind = CUSTOMER_KINDS.find((option) => option.value === value);
      if (kind) setValues((current) => ({ ...current, kind: kind.value }));
      return;
    }
    if (field === "paymentTerms") {
      const terms = PAYMENT_TERM_OPTIONS.find((option) => option.value === value);
      if (terms) setValues((current) => ({ ...current, paymentTerms: terms.value }));
      return;
    }
    setValues((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = {
      ...values,
      cvr: isPrivate ? null : values.cvr,
      ean: isPrivate ? null : values.ean,
    };
    saveCustomer.mutate(
      { customerId: customer?.id ?? null, body },
      { onSuccess: (saved) => onSaved(saved.id) },
    );
  }

  return {
    title: customer ? "Rediger kunde" : "Ny kunde",
    values,
    change,
    showBusinessFields: !isPrivate,
    kinds: CUSTOMER_KINDS,
    paymentTerms: PAYMENT_TERM_OPTIONS,
    busy: saveCustomer.isPending,
    submitLabel: saveCustomer.isPending ? "Gemmer…" : "Gem kunde",
    error: saveCustomer.error && apiErrorMessage(saveCustomer.error),
    submit,
  };
}
