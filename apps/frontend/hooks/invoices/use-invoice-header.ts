"use client";

import type { PaymentTerms } from "@kept/contracts";
import { useReducer } from "react";
import { INVOICE_MESSAGE } from "@/constants/invoices/invoices.constants";

interface InvoiceHeader {
  /** Empty until a customer is picked. */
  customerId: string;
  issuedOn: string;
  paymentTerms: PaymentTerms;
  reference: string;
  orderNumber: string;
  note: string;
}

export type InvoiceTextField = Exclude<keyof InvoiceHeader, "paymentTerms">;

type InvoiceHeaderChange =
  | { field: InvoiceTextField; value: string }
  | { field: "paymentTerms"; value: PaymentTerms };

function headerReducer(header: InvoiceHeader, change: InvoiceHeaderChange): InvoiceHeader {
  return { ...header, [change.field]: change.value };
}

/** The invoice's customer, dates, terms and the texts printed on it. */
export function useInvoiceHeader(today: string, customerId: string) {
  const [header, dispatch] = useReducer(headerReducer, {
    customerId,
    issuedOn: today,
    paymentTerms: "net_8",
    reference: "",
    orderNumber: "",
    note: INVOICE_MESSAGE,
  });

  return {
    header,
    setField: (field: InvoiceTextField, value: string) => dispatch({ field, value }),
    setPaymentTerms: (value: PaymentTerms) => dispatch({ field: "paymentTerms", value }),
  };
}
