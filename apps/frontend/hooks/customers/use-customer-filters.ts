"use client";

import { useState } from "react";
import type { CustomerFilter } from "@/types/customers";

export function useCustomerFilters() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CustomerFilter>("all");

  return { search, setSearch, filter, setFilter };
}
