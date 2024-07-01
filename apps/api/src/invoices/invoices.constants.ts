import type { AccountingProvider } from "@kept/contracts";

/** Issued and not yet paid: outstanding, or overdue once past the due date. */
export const OPEN_STATUSES = ["booked", "sent"] as const;

export const INVOICE_NUMBER_DIGITS = 4;

export const PROVIDER_NAMES: Record<AccountingProvider, string> = {
  dinero: "Dinero",
  economic: "e-conomic",
  billy: "Billy",
  uniconta: "Uniconta",
};

export const PAYMENT_REFERENCE_NOTE = "Angiv fakturanummer ved betaling.";
