"use client";

import type { SaveInvoiceBody, SendInvoiceBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createInvoice, sendInvoice } from "@/lib/api/invoices/invoices.api";
import { invoiceKeys } from "@/lib/api/invoices/invoices.keys";
import { storeInvoice } from "@/lib/invoices/store-invoice";

interface CreateInvoice {
  body: SaveInvoiceBody;
  /** Issues the draft straight away; null keeps it a draft. */
  send: SendInvoiceBody | null;
}

/** Drafts an invoice and, when asked, issues it in the same go. */
export function useCreateInvoice() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ body, send }: CreateInvoice) => {
      const draft = await createInvoice(client, body);
      return send ? sendInvoice(client, draft.id, send) : draft;
    },
    onSuccess: (invoice) => storeInvoice(queryClient, invoice),
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
}
