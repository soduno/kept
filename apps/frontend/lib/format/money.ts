import { MINUTES_PER_HOUR } from "@/constants/bookings/bookings.constants";

const TWO_DECIMALS = new Intl.NumberFormat("da-DK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** "1.050,00 kr." from øre. */
export function formatMoney(ore: number): string {
  return `${formatAmount(ore)} kr.`;
}

/** "1.050,00" from øre, for columns and totals that name the currency elsewhere. */
export function formatAmount(ore: number): string {
  return TWO_DECIMALS.format(ore / 100);
}

const WHOLE = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });

/** "450 kr." from øre, without decimals when there are none. */
export function formatPrice(ore: number): string {
  return `${WHOLE.format(ore / 100)} kr.`;
}

/** "2,00" hours from minutes. */
export function formatHours(minutes: number): string {
  return TWO_DECIMALS.format(minutes / MINUTES_PER_HOUR);
}
