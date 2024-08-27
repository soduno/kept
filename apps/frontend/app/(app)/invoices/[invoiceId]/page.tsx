import type { Metadata } from "next";
import { InvoiceView } from "@/components/invoices/invoice-view";

export const metadata: Metadata = {
  title: "Faktura · Kept",
};

export default async function InvoicePage({ params }: PageProps<"/invoices/[invoiceId]">) {
  const { invoiceId } = await params;
  return <InvoiceView invoiceId={invoiceId} />;
}
