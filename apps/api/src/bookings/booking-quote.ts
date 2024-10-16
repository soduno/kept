import {
  PRICE_UNIT_MINUTES,
  PRICE_UNITS,
  type PriceUnit,
  type ProductPrices,
  type QuoteLine,
} from "@kept/contracts";
import { MINUTES_PER_HOUR } from "./bookings.constants.js";

const KRONER = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });
const HOURS = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });

/** How a count of each unit reads on the line: one, many. */
const UNIT_NAMES: Record<Exclude<PriceUnit, "hour">, [string, string]> = {
  day: ["dag", "dage"],
  week: ["uge", "uger"],
  two_weeks: ["periode à 14 dage", "perioder à 14 dage"],
  month: ["måned", "måneder"],
};

function kroner(ore: number): string {
  return `${KRONER.format(ore / 100)} kr.`;
}

/** One unit priced in one price unit: hours exactly, longer units started counting as whole. */
function unitPrice(unit: PriceUnit, price: number, minutes: number) {
  if (unit === "hour") {
    const hours = minutes / MINUTES_PER_HOUR;
    return {
      label: `${HOURS.format(hours)} t × ${kroner(price)}`,
      amount: Math.round(price * hours),
    };
  }
  const count = Math.ceil(minutes / PRICE_UNIT_MINUTES[unit]);
  const [one, many] = UNIT_NAMES[unit];
  return {
    label: `${count} ${count === 1 ? one : many} × ${kroner(price)}`,
    amount: price * count,
  };
}

/**
 * The line in whichever of the product's price units comes cheapest for the time booked:
 * "Projektor Epson · 2 stk. × 3 dage × 250 kr.".
 */
export function linePrice(
  name: string,
  prices: ProductPrices,
  quantity: number,
  minutes: number,
): QuoteLine {
  let cheapest: { label: string; amount: number } | null = null;
  for (const unit of PRICE_UNITS) {
    const price = prices[unit];
    if (price === undefined) continue;
    const candidate = unitPrice(unit, price, minutes);
    if (!cheapest || candidate.amount < cheapest.amount) cheapest = candidate;
  }
  if (!cheapest) return { label: name, amount: 0 };

  const count = quantity > 1 ? `${quantity} stk. × ` : "";
  return { label: `${name} · ${count}${cheapest.label}`, amount: cheapest.amount * quantity };
}

/** Prices include VAT, so a line's VAT is the rate's share of its amount. */
export function vatOf(amount: number, vatRatePercent: number): number {
  return Math.round((amount * vatRatePercent) / (100 + vatRatePercent));
}
