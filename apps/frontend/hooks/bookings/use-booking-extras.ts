"use client";

import { useState } from "react";
import { NO_ADD_ON } from "@/constants/bookings/bookings.constants";
import { useProductOptions } from "@/hooks/products/use-product-options";

/** The product and add-on that set the booking's price; the first product until one is picked. */
export function useBookingExtras() {
  const [pickedProductId, setProductId] = useState<string | null>(null);
  const [addOnId, setAddOnId] = useState(NO_ADD_ON);
  const products = useProductOptions().data ?? [];

  const product =
    products.find((candidate) => candidate.id === pickedProductId) ?? products[0] ?? null;
  const addOn = product?.addons.find((candidate) => candidate.id === addOnId) ?? null;

  return {
    products,
    product,
    setProductId: (productId: string) => {
      setProductId(productId);
      setAddOnId(NO_ADD_ON);
    },
    addOn,
    setAddOnId,
  };
}
