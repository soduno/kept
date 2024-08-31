import type { AccountingProvider, InvoiceDelivery } from "@kept/contracts";
import type { InvoiceDisplayStatus, InvoiceTab } from "@/types/invoices";

export const ALL_INVOICES = "all";

export const INVOICE_TABS: readonly { value: InvoiceTab; label: string }[] = [
  { value: ALL_INVOICES, label: "Alle" },
  { value: "draft", label: "Kladde" },
  { value: "sent", label: "Sendt" },
  { value: "overdue", label: "Forfalden" },
  { value: "paid", label: "Betalt" },
];

export const INVOICE_STATUSES: Record<
  InvoiceDisplayStatus,
  { label: string; tone: "neutral" | "info" | "warning" | "success" }
> = {
  draft: { label: "Kladde", tone: "neutral" },
  booked: { label: "Bogført", tone: "info" },
  sent: { label: "Sendt", tone: "info" },
  overdue: { label: "Forfalden", tone: "warning" },
  paid: { label: "Betalt", tone: "success" },
};

/** "Bogfør ikke" is the empty value. */
export const NOT_BOOKED = "";

export const ACCOUNTING_SYSTEMS: readonly { value: AccountingProvider; label: string }[] = [
  { value: "dinero", label: "Dinero" },
  { value: "economic", label: "e-conomic" },
  { value: "billy", label: "Billy" },
  { value: "uniconta", label: "Uniconta" },
];

export const DELIVERIES: readonly { value: InvoiceDelivery; label: string }[] = [
  { value: "email", label: "E-mail med PDF" },
  { value: "none", label: "Send ikke, kun PDF" },
];

export const INVOICE_MESSAGE =
  "Tak for jeres booking. Betal venligst med fakturanummer som reference.";

export const INVOICE_CURRENCY = "DKK";

/** Waits this long after the last keystroke before searching. */
export const INVOICE_SEARCH_DEBOUNCE_MS = 250;
