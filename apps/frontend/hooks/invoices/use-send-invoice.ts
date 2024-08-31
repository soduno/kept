"use client";

import type { SendInvoiceBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { integrationKeys } from "@/lib/api/integrations/integrations.keys";
import { sendInvoice } from "@/lib/api/invoices/invoices.api";
import { storeInvoice } from "@/lib/invoices/store-invoice";

export function useSendInvoice() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ invoiceId, body }: { invoiceId: string; body: SendInvoiceBody }) =>
      sendInvoice(client, invoiceId, body),
    onSuccess: (invoice) => storeInvoice(queryClient, invoice),
    onError: () => void queryClient.invalidateQueries({ queryKey: integrationKeys.syncLog() }),
  });
}
