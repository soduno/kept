import type { BookingProduct } from "@kept/contracts";

/** "MacBook Pro 14", 2 × Projektor Epson": what a booking holds, on one line. */
export function productSummary(products: BookingProduct[]): string {
  return products
    .map((product) =>
      product.quantity > 1 ? `${product.quantity} × ${product.name}` : product.name,
    )
    .join(", ");
}
