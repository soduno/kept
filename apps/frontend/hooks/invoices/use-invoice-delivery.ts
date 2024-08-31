"use client";

import type { AccountingProvider, InvoiceDelivery, SendInvoiceBody } from "@kept/contracts";
import { useState } from "react";

/** Booked in Dinero and e-mailed to the customer, as the design starts. */
const INITIAL_DELIVERY: SendInvoiceBody = {
  integrationProvider: "dinero",
  createCustomer: true,
  delivery: "email",
};

/** Where an invoice is booked and how it reaches the customer, as the send body. */
export function useInvoiceDelivery() {
  const [delivery, setDelivery] = useState(INITIAL_DELIVERY);

  return {
    delivery,
    setProvider: (integrationProvider: AccountingProvider | null) =>
      setDelivery((current) => ({ ...current, integrationProvider })),
    setCreateCustomer: (createCustomer: boolean) =>
      setDelivery((current) => ({ ...current, createCustomer })),
    setChannel: (channel: InvoiceDelivery) =>
      setDelivery((current) => ({ ...current, delivery: channel })),
  };
}
