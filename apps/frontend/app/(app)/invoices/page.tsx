import type { Metadata } from "next";
import { connection } from "next/server";
import { InvoicesScreen } from "@/components/invoices/invoices-screen";

export const metadata: Metadata = {
  title: "Fakturaer · Kept",
};

export default async function InvoicesPage() {
  await connection();
  return <InvoicesScreen />;
}
