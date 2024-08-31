"use client";

import { notFound } from "next/navigation";
import { ACCOUNTING_SYSTEMS } from "@/constants/invoices/invoices.constants";
import { useInvoiceDelivery } from "@/hooks/invoices/use-invoice-delivery";
import { useInvoiceDetail } from "@/hooks/invoices/use-invoice-detail";
import { useSendInvoice } from "@/hooks/invoices/use-send-invoice";
import { ApiError } from "@/lib/api/api-error";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { invoiceDocument } from "@/lib/invoices/invoice-document";

export function useInvoice(invoiceId: string) {
  const { data: invoice, error } = useInvoiceDetail(invoiceId);
  const { delivery, setProvider, setCreateCustomer, setChannel } = useInvoiceDelivery();
  const sendInvoice = useSendInvoice();

  if (error instanceof ApiError && error.status === 404) notFound();

  const provider = delivery.integrationProvider;

  return {
    view: invoice ? invoiceDocument(invoice) : null,
    systems: [
      ...ACCOUNTING_SYSTEMS.map((system) => ({
        key: system.value,
        title: system.label,
        detail: "Bogfør fakturaen og opret kunden",
        selected: system.value === provider,
        select: () => setProvider(system.value),
      })),
      {
        key: "none",
        title: "Bogfør ikke",
        detail: "Fakturaen udstedes kun i Kept",
        selected: provider === null,
        select: () => setProvider(null),
      },
    ],
    createCustomer: delivery.createCustomer,
    setCreateCustomer,
    emailCustomer: delivery.delivery === "email",
    setEmailCustomer: (email: boolean) => setChannel(email ? "email" : "none"),
    send: () => sendInvoice.mutate({ invoiceId, body: delivery }),
    sending: sendInvoice.isPending,
    sendLabel: provider ? "Bogfør og send" : "Udsted faktura",
    error: sendInvoice.error && apiErrorMessage(sendInvoice.error),
  };
}
