"use client";

import { PRODUCT_STOCK_MAX } from "@kept/contracts";
import { type ChangeEvent, useState } from "react";

/** The new product's stock, as typed. */
export function useProductStock() {
  const [stock, setStock] = useState("1");

  return {
    stock,
    stockMax: PRODUCT_STOCK_MAX,
    changeStock: (event: ChangeEvent<HTMLInputElement>) => setStock(event.target.value),
  };
}
