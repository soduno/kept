import type { InvoicesSummaryDto, InvoiceTotal } from "@kept/contracts";
import { formatPrice } from "@/lib/format/money";

const PENDING = { amount: "–", detail: "" };

function countLabel(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

function invoiceStat(total: InvoiceTotal) {
  return {
    amount: formatPrice(total.amount),
    detail: countLabel(total.count, "faktura", "fakturaer"),
  };
}

/** The four key figures above the invoice list; dashes until the summary has loaded. */
export function invoiceStats(summary: InvoicesSummaryDto | undefined) {
  if (!summary) {
    return { ready: PENDING, outstanding: PENDING, overdue: PENDING, paid: PENDING };
  }
  return {
    ready: {
      amount: formatPrice(summary.ready.amount),
      detail: countLabel(summary.ready.count, "booking", "bookinger"),
    },
    outstanding: invoiceStat(summary.outstanding),
    overdue: invoiceStat(summary.overdue),
    paid: invoiceStat(summary.paidThisMonth),
  };
}
