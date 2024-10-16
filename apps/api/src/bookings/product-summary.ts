/** "MacBook Pro 14", 2 × Projektor Epson": what a booking holds, on one line. */
export function productSummary(lines: { quantity: number; product: { name: string } }[]): string {
  return lines
    .map((line) =>
      line.quantity > 1 ? `${line.quantity} × ${line.product.name}` : line.product.name,
    )
    .join(", ");
}
