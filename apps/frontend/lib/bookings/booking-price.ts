import type { BookingQuote } from "@kept/contracts";
import { formatMoney } from "@/lib/format/money";
import type { PriceLine } from "@/types/bookings";

/** The price box's lines and total from the server's quote. */
export function bookingPrice(quote: BookingQuote): { lines: PriceLine[]; total: string } {
  const lines: PriceLine[] = quote.lines.map((line) => ({
    label: line.label,
    amount: formatMoney(line.amount),
    muted: false,
  }));
  lines.push({
    label: `Heraf moms ${quote.vatRatePercent} %`,
    amount: formatMoney(quote.vat),
    muted: true,
  });
  return { lines, total: formatMoney(quote.total) };
}
