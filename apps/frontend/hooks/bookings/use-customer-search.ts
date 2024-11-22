"use client";

import { useState } from "react";

/** What is typed in the customer search, and the customer picked from it. */
export function useCustomerSearch() {
  const [query, setQuery] = useState("");
  const [customerId, setCustomerId] = useState<string | null>(null);

  return {
    query,
    setQuery,
    customerId,
    pickCustomer: (id: string) => {
      setCustomerId(id);
      setQuery("");
    },
    clearCustomer: () => setCustomerId(null),
  };
}
