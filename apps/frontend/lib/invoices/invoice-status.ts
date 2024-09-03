import type { InvoiceStatus } from "@kept/contracts";
import { INVOICE_STATUSES } from "@/constants/invoices/invoices.constants";

/** The status pill for an invoice; an overdue one shows as such whatever it was issued as. */
export function invoiceStatus(status: InvoiceStatus, overdue: boolean) {
  return INVOICE_STATUSES[overdue ? "overdue" : status];
}
