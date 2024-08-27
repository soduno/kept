import type { Metadata } from "next";
import { connection } from "next/server";
import { NewInvoice } from "@/components/invoices/new-invoice";
import { todayIso } from "@/lib/format/date";

export const metadata: Metadata = {
  title: "Ny faktura · Kept",
};

export default async function NewInvoicePage() {
  await connection();
  return <NewInvoice today={todayIso()} />;
}
