import { MINUTES_PER_DAY, MINUTES_PER_HOUR } from "@/constants/bookings/bookings.constants";
import type { TimeRange } from "@/types/bookings";

/** "08:30" to minutes after midnight. */
export function parseClock(clock: string): number {
  const [hours = "0", minutes = "0"] = clock.split(":");
  return Number(hours) * MINUTES_PER_HOUR + Number(minutes);
}

export function formatClock(minutes: number): string {
  return `${pad(Math.floor(minutes / MINUTES_PER_HOUR))}:${pad(minutes % MINUTES_PER_HOUR)}`;
}

export function formatHour(hour: number): string {
  return pad(hour);
}

/** "08:30–11:00", or "09–12" where space is short and both ends are on the hour. */
export function formatTimeRange(range: TimeRange, compact = false): string {
  if (compact && isOnTheHour(range.start) && isOnTheHour(range.end)) {
    return `${formatHour(range.start / MINUTES_PER_HOUR)}–${formatHour(range.end / MINUTES_PER_HOUR)}`;
  }
  return `${formatClock(range.start)}–${formatClock(range.end)}`;
}

/** "2 t", "1 t 30 min", "45 min" or "2 d" from minutes. */
export function formatDuration(minutes: number): string {
  const days = Math.floor(minutes / MINUTES_PER_DAY);
  const hours = Math.floor((minutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  const units = [
    { amount: days, label: "d" },
    { amount: hours, label: "t" },
    { amount: rest, label: "min" },
  ];
  return units
    .filter((unit) => unit.amount > 0)
    .map((unit) => `${unit.amount} ${unit.label}`)
    .join(" ");
}

function isOnTheHour(minutes: number): boolean {
  return minutes % MINUTES_PER_HOUR === 0;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}
