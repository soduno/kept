"use client";

import { useState } from "react";

/** What is typed in the new booking's "Tilføj produkt" field. */
export function useProductSearch() {
  const [query, setQuery] = useState("");
  return { query, setQuery };
}
