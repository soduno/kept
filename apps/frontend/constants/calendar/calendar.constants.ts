export const WEEKDAY_LABELS = [
  { short: "Ma", long: "mandag" },
  { short: "Ti", long: "tirsdag" },
  { short: "On", long: "onsdag" },
  { short: "To", long: "torsdag" },
  { short: "Fr", long: "fredag" },
  { short: "Lø", long: "lørdag" },
  { short: "Sø", long: "søndag" },
] as const;

export const DAY_MS = 86_400_000;

/** How far each key moves the highlighted day in the calendar grid. */
export const DAY_STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

export const MONTH_STEPS: Partial<Record<string, number>> = {
  PageUp: -1,
  PageDown: 1,
};
