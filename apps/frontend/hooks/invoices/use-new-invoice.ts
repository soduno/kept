"use client";

import {
  INVOICE_LINE_UNITS,
  INVOICE_VAT_RATES,
  invoiceDueDate,
  invoiceTotals,
  type SendInvoiceBody,
} from "@kept/contracts";
import { useRouter } from "next/navigation";
import type { ChangeEvent } from "react";
import { PAYMENT_TERM_OPTIONS } from "@/constants/customers/customers.constants";
import {
  ACCOUNTING_SYSTEMS,
  DELIVERIES,
  INVOICE_CURRENCY,
  NOT_BOOKED,
} from "@/constants/invoices/invoices.constants";
import { INVOICES_HREF } from "@/constants/navigation/navigation.constants";
import { useCustomerDetail } from "@/hooks/customers/use-customer-detail";
import { useCustomerOptions } from "@/hooks/customers/use-customer-options";
import { useCreateInvoice } from "@/hooks/invoices/use-create-invoice";
import { useInvoiceDelivery } from "@/hooks/invoices/use-invoice-delivery";
import { type InvoiceTextField, useInvoiceHeader } from "@/hooks/invoices/use-invoice-header";
import { useInvoiceLines } from "@/hooks/invoices/use-invoice-lines";
import { useNextInvoiceNumber } from "@/hooks/invoices/use-next-invoice-number";
import { useReadyBookings } from "@/hooks/invoices/use-ready-bookings";
import { useInvoiceProductOptions } from "@/hooks/products/use-invoice-product-options";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { formatLongDate } from "@/lib/format/date";
import { formatShortDateTime } from "@/lib/format/date-time";
import { formatAmount, formatMoney } from "@/lib/format/money";
import { customerIdentification } from "@/lib/invoices/customer-identification";
import { draftLineAmount, isCompleteLine, lineInput } from "@/lib/invoices/draft-lines";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type FieldChange = ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;

/** `customerId` picks the customer from the start; empty leaves the choice to the user. */
export function useNewInvoice(today: string, customerId: string) {
  const router = useRouter();
  const { header, setField, setPaymentTerms } = useInvoiceHeader(today, customerId);
  const invoiceLines = useInvoiceLines();
  const { delivery, setProvider, setChannel } = useInvoiceDelivery();
  const customers = useCustomerOptions().data ?? [];
  const customer = useCustomerDetail(header.customerId || null).data;
  const readyBookings = useReadyBookings(header.customerId);
  const products = useInvoiceProductOptions().data ?? [];
  const nextNumber = useNextInvoiceNumber().data;
  const createInvoice = useCreateInvoice();

  const lines = invoiceLines.lines.map(lineInput);
  const totals = invoiceTotals(lines);
  const total = formatAmount(totals.total);
  const datedCorrectly = ISO_DATE_PATTERN.test(header.issuedOn);
  const canSave =
    header.customerId !== "" && datedCorrectly && lines.length > 0 && lines.every(isCompleteLine);
  const provider = delivery.integrationProvider;

  function save(send: SendInvoiceBody | null) {
    createInvoice.mutate(
      {
        body: {
          customerId: header.customerId,
          issuedOn: header.issuedOn,
          paymentTerms: header.paymentTerms,
          bookingIds: invoiceLines.pickedBookingIds,
          lines,
          reference: header.reference,
          orderNumber: header.orderNumber,
          note: header.note,
        },
        send,
      },
      { onSuccess: (invoice) => router.push(`${INVOICES_HREF}/${invoice.id}`) },
    );
  }

  function changeCustomer(event: ChangeEvent<HTMLSelectElement>) {
    setField("customerId", event.target.value);
    invoiceLines.reset();
  }

  function changeTerms(event: ChangeEvent<HTMLSelectElement>) {
    const option = PAYMENT_TERM_OPTIONS.find((terms) => terms.value === event.target.value);
    if (option) setPaymentTerms(option.value);
  }

  function changeBookIn(event: ChangeEvent<HTMLSelectElement>) {
    const system = ACCOUNTING_SYSTEMS.find((option) => option.value === event.target.value);
    setProvider(system?.value ?? null);
  }

  function changeDelivery(event: ChangeEvent<HTMLSelectElement>) {
    const option = DELIVERIES.find((channel) => channel.value === event.target.value);
    if (option) setChannel(option.value);
  }

  function addProduct(event: ChangeEvent<HTMLSelectElement>) {
    const product = products.find((candidate) => candidate.id === event.target.value);
    if (!product) return;
    invoiceLines.addLine({
      bookingId: null,
      description: product.name,
      quantity: 1,
      unit: product.unit,
      unitPrice: product.unitPrice,
      vatRatePercent: product.vatRatePercent,
    });
  }

  return {
    number: nextNumber ? `nr. ${nextNumber.number}` : "",
    back: { href: INVOICES_HREF, label: "Fakturaer" },
    customerId: header.customerId,
    customerOptions: customers.map(({ id, name }) => ({ id, name })),
    changeCustomer,
    issuedOn: header.issuedOn,
    changeField: (field: InvoiceTextField) => (event: FieldChange) =>
      setField(field, event.target.value),
    terms: header.paymentTerms,
    termOptions: PAYMENT_TERM_OPTIONS,
    changeTerms,
    customer: customer && {
      name: customer.name,
      address: [customer.address, customer.postalCity].filter(Boolean).join(", "),
      identification: customerIdentification(customer),
    },
    due: datedCorrectly
      ? formatLongDate(invoiceDueDate(header.issuedOn, header.paymentTerms).dueOn)
      : "–",
    customerPicked: header.customerId !== "",
    bookingsLoading: readyBookings.isLoading,
    bookings: (readyBookings.data ?? []).map((booking) => ({
      id: booking.id,
      title: booking.title,
      when: `${booking.products} · ${formatShortDateTime(booking.startsAt)}`,
      amount: formatMoney(booking.total),
      picked: invoiceLines.pickedBookingIds.includes(booking.id),
      toggle: () => invoiceLines.toggleBooking(booking),
    })),
    lines: invoiceLines.lines.map((line) => ({
      ...line,
      amount: formatAmount(draftLineAmount(line)),
    })),
    units: INVOICE_LINE_UNITS,
    vatRates: INVOICE_VAT_RATES,
    editLine: invoiceLines.editLine,
    removeLine: invoiceLines.removeLine,
    addBlankLine: () =>
      invoiceLines.addLine({
        bookingId: null,
        description: "",
        quantity: 1,
        unit: "stk.",
        unitPrice: 0,
        vatRatePercent: 25,
      }),
    products: products.map((product) => ({
      id: product.id,
      label: `${product.name} · ${formatMoney(product.unitPrice)}`,
    })),
    addProduct,
    reference: header.reference,
    orderNumber: header.orderNumber,
    note: header.note,
    subtotal: formatMoney(totals.subtotal),
    vat: formatMoney(totals.vat),
    total,
    currency: INVOICE_CURRENCY,
    bookIn: provider ?? NOT_BOOKED,
    bookInOptions: [...ACCOUNTING_SYSTEMS, { value: NOT_BOOKED, label: "Bogfør ikke" }],
    changeBookIn,
    sendAs: delivery.delivery,
    sendAsOptions: DELIVERIES,
    changeDelivery,
    recipient: customer?.email ?? "–",
    canSave,
    saveDraft: () => save(null),
    send: () => save(delivery),
    savingDraft: createInvoice.isPending && createInvoice.variables.send === null,
    sending: createInvoice.isPending && createInvoice.variables.send !== null,
    sendLabel: provider ? `Bogfør og send ${total} kr.` : `Udsted ${total} kr.`,
    error: createInvoice.error && apiErrorMessage(createInvoice.error),
  };
}
