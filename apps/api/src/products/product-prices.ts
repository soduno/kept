import {
  PRICE_UNITS,
  type PriceUnit,
  type ProductPrices,
  ProductPricesSchema,
} from "@kept/contracts";

/** The prices column was validated on write; this only narrows its JSON type. */
export function storedPrices(stored: unknown): ProductPrices {
  const parsed = ProductPricesSchema.safeParse(stored);
  return parsed.success ? parsed.data : {};
}

/** The price of the shortest unit the product has, with its unit; null without prices. */
export function basePrice(prices: ProductPrices): { unit: PriceUnit; price: number } | null {
  for (const unit of PRICE_UNITS) {
    const price = prices[unit];
    if (price !== undefined) return { unit, price };
  }
  return null;
}
