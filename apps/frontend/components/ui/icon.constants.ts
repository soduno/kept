export const ICON_PATHS = {
  alert: ["M12 3l10 18H2z", "M12 10v5M12 18v.5"],
  "at-sign": ["M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z", "M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"],
  calendar: [
    "M6 4h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z",
    "M3 9h18M8 2v4M16 2v4",
  ],
  check: ["M20 6L9 17l-5-5"],
  "chevron-down": ["M6 9l6 6 6-6"],
  close: ["M6 6l12 12M18 6L6 18"],
  clock: ["M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", "M12 7v5l3 2"],
  file: ["M6 2h9l5 5v15H6z", "M14 2v6h6M9 13h8M9 17h6"],
  /** Dots drawn as zero-length round-capped strokes; use with a thick stroke. */
  grip: ["M9 6h0M15 6h0M9 12h0M15 12h0M9 18h0M15 18h0"],
  gear: [
    "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    "M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
  ],
  "grid-plus": [
    "M5 3h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
    "M16 3h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
    "M5 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Z",
    "M17.5 14v7M14 17.5h7",
  ],
  inbox: [
    "M22 12h-6l-2 3h-4l-2-3H2",
    "M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z",
  ],
  key: ["M12 15.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z", "M10.7 12.3L21 2M16 7l3 3M18.5 4.5l2 2"],
  lock: [
    "M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z",
    "M8 11V7a4 4 0 0 1 8 0v4",
  ],
  link: ["M9 7H6a4 4 0 0 0 0 8h3M15 7h3a4 4 0 0 1 0 8h-3M8 11h8"],
  "log-out": ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5M21 12H9"],
  mail: ["M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z", "M3 7l9 6 9-6"],
  package: ["M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8"],
  plug: ["M9 7V3M15 7V3M6 7h12v4a6 6 0 0 1-12 0zM12 17v4"],
  search: ["M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z", "M20 20l-4-4"],
  "shield-lock": [
    "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    "M10 11h4a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z",
    "M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11",
  ],
  "shield-check": ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M8.5 12l2.5 2.5 4.5-5"],
  user: ["M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z", "M4 21a8 8 0 0 1 16 0"],
  users: [
    "M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    "M2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 0 0 0-6M22 21c0-3-2-5-4-5.5",
  ],
} satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof ICON_PATHS;

export const ICON_SIZES = {
  badge: 9,
  field: 16,
  step: 18,
  nav: 18,
  notice: 20,
  hero: 28,
  panel: 32,
} satisfies Record<string, number>;

export type IconSize = keyof typeof ICON_SIZES;
