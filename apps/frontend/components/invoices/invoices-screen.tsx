"use client";

import { InvoiceStats } from "@/components/invoices/invoice-stats";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { ActionLink } from "@/components/ui/action-link";
import { PageHeader } from "@/components/ui/page-header";
import { NEW_INVOICE_HREF } from "@/constants/navigation/navigation.constants";
import { useInvoices } from "@/hooks/invoices/use-invoices";

export function InvoicesScreen() {
  const invoices = useInvoices();

  return (
    <>
      <PageHeader title="Fakturaer" subtitle={invoices.subtitle}>
        <ActionLink tone="quiet" href={NEW_INVOICE_HREF}>
          Fakturér klar ({invoices.readyCount})
        </ActionLink>
        <ActionLink tone="primary" href={NEW_INVOICE_HREF}>
          + Ny faktura
        </ActionLink>
      </PageHeader>
      <InvoiceStats stats={invoices.stats} month={invoices.month} />
      <InvoiceTable
        filters={invoices.filters}
        onFilter={invoices.setFilter}
        search={invoices.search}
        onSearch={invoices.changeSearch}
        loading={invoices.loading}
        narrowed={invoices.narrowed}
        rows={invoices.rows}
        hasMore={invoices.hasMore}
        loadingMore={invoices.loadingMore}
        onLoadMore={invoices.loadMore}
      />
    </>
  );
}
