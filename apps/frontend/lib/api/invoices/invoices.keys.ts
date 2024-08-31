import type { InvoiceQuery } from "@kept/contracts";

export const invoiceKeys = {
  all: ["invoices"] as const,
  lists: () => [...invoiceKeys.all, "list"] as const,
  list: (query: Omit<InvoiceQuery, "cursor">) => [...invoiceKeys.lists(), query] as const,
  summary: () => [...invoiceKeys.all, "summary"] as const,
  nextNumber: () => [...invoiceKeys.all, "next-number"] as const,
  readyBookings: (customerId: string) => [...invoiceKeys.all, "ready", customerId] as const,
  detail: (id: string) => [...invoiceKeys.all, "detail", id] as const,
};
