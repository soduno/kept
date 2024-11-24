import type { BookingQuoteLine, ProductOption } from "@kept/contracts";
import { formatMoment, windowLength } from "@/lib/bookings/booking-window";
import { productPriceLabel } from "@/lib/bookings/search-matches";
import { initials } from "@/lib/customers/customer-view";
import { formatMoney } from "@/lib/format/money";
import type { BookingWindow, NewBookingLine, NewBookingLineView } from "@/types/bookings";

/** "2 stk. × 3 dage × 195 kr." from the quote's "Projektor · 2 stk. × 3 dage × 195 kr.". */
function calculationOf(label: string): string {
  const separator = label.indexOf(" · ");
  return separator === -1 ? "" : label.slice(separator + 3);
}

function availabilityOf(quote: BookingQuoteLine, clash: boolean): string {
  const free = `${quote.available} af ${quote.stock} ledige`;
  return clash ? free : `${free} hele perioden`;
}

/**
 * A line as the form shows it. `window` is the period it is booked for: its own, or the shared
 * one. Until the quote is back the line shows no availability and can't grow.
 */
export function newBookingLineView(
  line: NewBookingLine,
  product: ProductOption,
  window: BookingWindow,
  quote: BookingQuoteLine | undefined,
): NewBookingLineView {
  const clash = quote !== undefined && quote.available < line.quantity;

  return {
    key: line.key,
    name: product.name,
    initials: initials(product.name) || product.name.slice(0, 2).toUpperCase(),
    typeName: product.typeName,
    priceLabel: productPriceLabel(product),
    quantity: line.quantity,
    canAdd: quote !== undefined && line.quantity < quote.available,
    canRemove: line.quantity > 1,
    availability: quote ? availabilityOf(quote, clash) : "Tjekker ledighed…",
    clash,
    busyText:
      clash && quote.busy
        ? `Optaget: udlejet til ${quote.busy.title} til og med ${formatMoment(quote.busy.endsAt)}.`
        : null,
    freeFromLabel: clash && quote.busy ? `Fra ${formatMoment(quote.busy.freeFrom)}` : null,
    alternative:
      clash && quote.alternative
        ? { id: quote.alternative.id, label: `Vælg ${quote.alternative.name} i stedet` }
        : null,
    calculation: quote ? calculationOf(quote.price.label) : "",
    total: quote ? formatMoney(quote.price.amount) : "",
    window,
    windowLabel: windowLength(window),
  };
}
