import type { Metadata } from "next";
import { connection } from "next/server";
import { NewInvoice } from "@/components/invoices/new-invoice";
import { todayIso } from "@/lib/format/date";
import { readNewInvoiceCustomer } from "@/lib/invoices/new-invoice-link";

export const metadata: Metadata = {
  title: "Ny faktura · Kept",
};

export default async function NewInvoicePage({ searchParams }: PageProps<"/invoices/new">) {
  await connection();
  return <NewInvoice today={todayIso()} customerId={readNewInvoiceCustomer(await searchParams)} />;
}
