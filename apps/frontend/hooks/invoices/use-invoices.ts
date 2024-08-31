"use client";

import { type ChangeEvent, useState } from "react";
import { PROVIDER_LABELS } from "@/constants/customers/customers.constants";
import {
  ALL_INVOICES,
  INVOICE_SEARCH_DEBOUNCE_MS,
  INVOICE_TABS,
} from "@/constants/invoices/invoices.constants";
import { INVOICES_HREF } from "@/constants/navigation/navigation.constants";
import { useDebouncedValue } from "@/hooks/dom/use-debounced-value";
import { useInvoiceList } from "@/hooks/invoices/use-invoice-list";
import { useInvoicesSummary } from "@/hooks/invoices/use-invoices-summary";
import { formatMonth, formatShortDate, todayIso } from "@/lib/format/date";
import { formatAmount } from "@/lib/format/money";
import { invoiceStats } from "@/lib/invoices/invoice-stats";
import { invoiceStatus } from "@/lib/invoices/invoice-status";
import type { InvoiceTab } from "@/types/invoices";

export function useInvoices() {
  const [tab, setTab] = useState<InvoiceTab>(ALL_INVOICES);
  const [search, setSearch] = useState("");
  const settledSearch = useDebouncedValue(search.trim(), INVOICE_SEARCH_DEBOUNCE_MS);
  const list = useInvoiceList(settledSearch, tab === ALL_INVOICES ? undefined : tab);
  const summary = useInvoicesSummary().data;
  const month = formatMonth(todayIso());
  const invoices = list.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    subtitle: `Overblik for ${month}`,
    month: month.split(" ")[0] ?? "",
    readyCount: summary?.ready.count ?? 0,
    stats: invoiceStats(summary),
    filters: INVOICE_TABS.map((option) => ({
      ...option,
      count: summary?.counts[option.value] ?? 0,
      selected: option.value === tab,
    })),
    setFilter: setTab,
    search,
    changeSearch: (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value),
    loading: list.isPending,
    narrowed: settledSearch !== "" || tab !== ALL_INVOICES,
    rows: invoices.map((invoice) => {
      const status = invoiceStatus(invoice.status, invoice.overdue);
      return {
        id: invoice.id,
        href: `${INVOICES_HREF}/${invoice.id}`,
        number: invoice.number,
        customer: invoice.customerName,
        issued: formatShortDate(invoice.issuedOn),
        due: formatShortDate(invoice.dueOn),
        statusLabel: status.label,
        statusTone: status.tone,
        accounting: invoice.accountingProvider
          ? `${PROVIDER_LABELS[invoice.accountingProvider]} ✓`
          : "–",
        amount: formatAmount(invoice.total),
      };
    }),
    hasMore: list.hasNextPage,
    loadingMore: list.isFetchingNextPage,
    loadMore: () => void list.fetchNextPage(),
  };
}
