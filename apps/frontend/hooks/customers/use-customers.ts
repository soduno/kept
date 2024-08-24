"use client";

import { type ChangeEvent, useState } from "react";
import { CUSTOMER_FILTERS, SEARCH_DEBOUNCE_MS } from "@/constants/customers/customers.constants";
import { useCustomerDetail } from "@/hooks/customers/use-customer-detail";
import { useCustomerFilters } from "@/hooks/customers/use-customer-filters";
import { useCustomerList } from "@/hooks/customers/use-customer-list";
import { useCustomersSummary } from "@/hooks/customers/use-customers-summary";
import { useDebouncedValue } from "@/hooks/dom/use-debounced-value";
import { customerDetail, customerRow } from "@/lib/customers/customer-view";

type AsideMode = "card" | "new" | "edit";

export function useCustomers() {
  const { search, setSearch, filter, setFilter } = useCustomerFilters();
  const settledSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const list = useCustomerList(settledSearch, filter === "all" ? undefined : filter);
  const summary = useCustomersSummary();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [mode, setMode] = useState<AsideMode>("card");

  const customers = list.data?.pages.flatMap((page) => page.items) ?? [];
  const selectedId = pickedId ?? customers[0]?.id ?? null;
  const detail = useCustomerDetail(selectedId);
  const count = summary.data?.count;

  function selectCustomer(customerId: string) {
    setPickedId(customerId);
    setMode("card");
  }

  return {
    summary: count === undefined ? "" : `${count} ${count === 1 ? "kunde" : "kunder"}`,
    search,
    changeSearch: (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value),
    filters: CUSTOMER_FILTERS.map((option) => ({ ...option, pressed: option.value === filter })),
    setFilter,
    loading: list.isPending,
    searching: settledSearch !== "",
    rows: customers.map((customer) => customerRow(customer, selectedId)),
    hasMore: list.hasNextPage,
    loadingMore: list.isFetchingNextPage,
    loadMore: () => void list.fetchNextPage(),
    selectCustomer,
    mode,
    startNew: () => setMode("new"),
    startEdit: () => setMode("edit"),
    closeForm: () => setMode("card"),
    saved: selectCustomer,
    customer: detail.data ?? null,
    detail: detail.data && customerDetail(detail.data),
  };
}
