import type { InvoiceDto } from "@kept/contracts";
import type { QueryClient } from "@tanstack/react-query";
import { customerKeys } from "@/lib/api/customers/customers.keys";
import { integrationKeys } from "@/lib/api/integrations/integrations.keys";
import { invoiceKeys } from "@/lib/api/invoices/invoices.keys";
import { navigationKeys } from "@/lib/api/navigation/navigation.keys";

/** Puts the server's invoice in the cache and refreshes what it moves: lists, totals, customer. */
export function storeInvoice(queryClient: QueryClient, invoice: InvoiceDto) {
  queryClient.setQueryData(invoiceKeys.detail(invoice.id), invoice);
  void queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: invoiceKeys.summary() });
  void queryClient.invalidateQueries({ queryKey: invoiceKeys.nextNumber() });
  void queryClient.invalidateQueries({ queryKey: invoiceKeys.readyBookings(invoice.customerId) });
  void queryClient.invalidateQueries({ queryKey: customerKeys.detail(invoice.customerId) });
  void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: navigationKeys.all });
  void queryClient.invalidateQueries({ queryKey: integrationKeys.syncLog() });
}
