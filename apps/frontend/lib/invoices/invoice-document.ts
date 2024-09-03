import type { InvoiceDto, InvoiceParty } from "@kept/contracts";
import { PAYMENT_TERM_OPTIONS } from "@/constants/customers/customers.constants";
import { BOOKINGS_HREF, INVOICES_HREF } from "@/constants/navigation/navigation.constants";
import { formatLongDate, todayIso } from "@/lib/format/date";
import { formatShortDateTime } from "@/lib/format/date-time";
import { formatAmount } from "@/lib/format/money";
import { invoiceStatus } from "@/lib/invoices/invoice-status";

const QUANTITY = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });

function partyLines(party: InvoiceParty): string[] {
  const lines = [...party.addressLines];
  if (party.vatNumber) lines.push(`CVR ${party.vatNumber}`);
  return lines;
}

function termsLabel(invoice: InvoiceDto): string {
  const option = PAYMENT_TERM_OPTIONS.find((terms) => terms.value === invoice.paymentTerms);
  return option?.label ?? `${invoice.paymentTermsDays} dage`;
}

/** Everything the invoice page shows, formatted, from the server's invoice. */
export function invoiceDocument(invoice: InvoiceDto) {
  const open = invoice.status === "booked" || invoice.status === "sent";
  const status = invoiceStatus(invoice.status, open && invoice.dueOn < todayIso());
  const terms = termsLabel(invoice);
  const { customer } = invoice;
  const bookingCount = `${invoice.bookingCount} ${invoice.bookingCount === 1 ? "booking" : "bookinger"}`;

  return {
    title: `Faktura ${invoice.number}`,
    back: invoice.bookingTitle
      ? { href: BOOKINGS_HREF, label: `Booking: ${invoice.bookingTitle}` }
      : { href: INVOICES_HREF, label: "Fakturaer" },
    statusLabel: status.label,
    statusTone: status.tone,
    isDraft: invoice.status === "draft",
    paper: {
      seller: { name: invoice.seller.name, lines: partyLines(invoice.seller) },
      number: invoice.number,
      issued: formatLongDate(invoice.issuedOn),
      due: formatLongDate(invoice.dueOn),
      terms: terms.toLowerCase(),
      customerName: customer.name,
      billTo: [
        ...(customer.attention ? [`Att.: ${customer.attention}`] : []),
        ...partyLines(customer),
      ],
      lines: invoice.lines.map((line) => ({
        id: line.id,
        description: line.description,
        quantity: QUANTITY.format(line.quantity),
        unit: line.unit,
        unitPrice: formatAmount(line.unitPrice),
        amount: formatAmount(line.amount),
      })),
      subtotal: formatAmount(invoice.subtotal),
      vatLabel: invoice.vatRatePercent === null ? "Moms" : `Moms ${invoice.vatRatePercent} %`,
      vat: formatAmount(invoice.vat),
      total: formatAmount(invoice.total),
      currency: invoice.currency,
      note: invoice.note,
      paymentLines: invoice.paymentInstructions,
    },
    recipient: customer.email,
    details: [
      { label: "Bookinger", value: bookingCount },
      { label: "Betalingsbetingelser", value: terms },
      { label: "Valuta", value: invoice.currency },
      { label: "Modtager", value: customer.email ?? "–" },
    ],
    history: invoice.history.map((event) => ({
      id: event.id,
      text: `${formatShortDateTime(event.at)} · ${event.text}`,
    })),
  };
}
