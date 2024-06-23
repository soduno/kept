import {
  type BookingQuote,
  PRICE_UNIT_MINUTES,
  PRICE_UNITS,
  type PriceUnit,
  type QuoteLine,
} from "@kept/contracts";
import { basePrice, storedPrices } from "../products/product-prices.js";
import { MINUTES_PER_HOUR, STANDARD_VAT_PERCENT } from "./bookings.constants.js";
import type { PricedProduct } from "./bookings.repository.js";

const KRONER = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });
const HOURS = new Intl.NumberFormat("da-DK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** How a count of each unit reads on the line: one, many. */
const UNIT_NAMES: Record<Exclude<PriceUnit, "hour">, [string, string]> = {
  day: ["dag", "dage"],
  week: ["uge", "uger"],
  two_weeks: ["periode à 14 dage", "perioder à 14 dage"],
  month: ["måned", "måneder"],
};

type Addon = PricedProduct["addons"][number]["addon"];

function kroner(ore: number): string {
  return `${KRONER.format(ore / 100)} kr.`;
}

/** The booking priced in one unit: hours exactly, longer units started counting as whole. */
function unitLine(name: string, unit: PriceUnit, price: number, minutes: number): QuoteLine {
  if (unit === "hour") {
    const hours = minutes / MINUTES_PER_HOUR;
    return {
      label: `${name} · ${HOURS.format(hours)} t × ${kroner(price)}`,
      amount: Math.round(price * hours),
    };
  }
  const count = Math.ceil(minutes / PRICE_UNIT_MINUTES[unit]);
  const [one, many] = UNIT_NAMES[unit];
  return {
    label: `${name} · ${count} ${count === 1 ? one : many} × ${kroner(price)}`,
    amount: price * count,
  };
}

/** The product's line in whichever of its price units comes cheapest for the time booked. */
function productLine(product: PricedProduct, minutes: number): QuoteLine {
  const prices = storedPrices(product.prices);
  let cheapest: QuoteLine | null = null;
  for (const unit of PRICE_UNITS) {
    const price = prices[unit];
    if (price === undefined) continue;
    const line = unitLine(product.name, unit, price, minutes);
    if (!cheapest || line.amount < cheapest.amount) cheapest = line;
  }
  return cheapest ?? { label: product.name, amount: 0 };
}

/** Prices include VAT, so the VAT is the rate's share of the gross total. */
export function quoteBooking(
  product: PricedProduct,
  addons: Addon[],
  minutes: number,
): BookingQuote {
  const lines = [
    productLine(product, minutes),
    ...addons.map((addon) => ({
      label: addon.name,
      amount: basePrice(storedPrices(addon.prices))?.price ?? 0,
    })),
  ];
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  const vatRatePercent = product.vatClass === "exempt" ? 0 : STANDARD_VAT_PERCENT;
  const vat = Math.round((total * vatRatePercent) / (100 + vatRatePercent));

  return { lines, vatRatePercent, vat, total };
}
