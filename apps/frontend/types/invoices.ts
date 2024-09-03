import type { InvoiceFilter, InvoiceStatus } from "@kept/contracts";
import type { ALL_INVOICES } from "@/constants/invoices/invoices.constants";

export type InvoiceTab = InvoiceFilter | typeof ALL_INVOICES;

/** The status as the list shows it: an issued invoice past its due date is overdue. */
export type InvoiceDisplayStatus = InvoiceStatus | "overdue";

export type DraftLineField = "description" | "quantity" | "unit" | "unitPrice" | "vatRate";

/** A line being edited on a new invoice; numbers are kept as typed. */
export interface DraftLine {
  key: string;
  /** The booking the line came from, so unticking the booking takes it off again. */
  bookingId: string | null;
  description: string;
  quantity: string;
  unit: string;
  /** Kroner excluding VAT, as typed. */
  unitPrice: string;
  vatRate: string;
}
