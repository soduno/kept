import type { Locale, TimeZone, WeekStart } from "@kept/contracts";

export const SETTINGS_TABS = [
  { value: "profile", label: "Profil" },
  { value: "security", label: "Sikkerhed" },
  { value: "notifications", label: "Notifikationer" },
  { value: "company", label: "Virksomhed" },
  { value: "team", label: "Brugere" },
  { value: "subscription", label: "Abonnement" },
] as const;

export const INITIAL_SETTINGS_TAB = "profile";

/** The tabs "Gem ændringer" saves; the header button submits the open tab's form. */
export const SAVABLE_SETTINGS_TABS = ["profile", "security", "company"] as const;
export const SETTINGS_FORM_ID = "settings-form";
export const SAVE_SETTINGS_MUTATION_KEY = ["settings", "save"] as const;

export const LANGUAGE_OPTIONS: { value: Locale; label: string }[] = [
  { value: "da", label: "Dansk" },
  { value: "en", label: "English" },
];

export const TIME_ZONE_OPTIONS: { value: TimeZone; label: string }[] = [
  { value: "Europe/Copenhagen", label: "København" },
  { value: "Europe/Oslo", label: "Oslo" },
  { value: "Europe/Stockholm", label: "Stockholm" },
  { value: "Europe/Berlin", label: "Berlin" },
  { value: "Europe/London", label: "London" },
  { value: "Atlantic/Faroe", label: "Tórshavn" },
  { value: "America/Nuuk", label: "Nuuk" },
];

export const DEFAULT_TIME_ZONE: TimeZone = "Europe/Copenhagen";

export const WEEK_START_OPTIONS: { value: WeekStart; label: string }[] = [
  { value: "monday", label: "Mandag" },
  { value: "sunday", label: "Søndag" },
];

export const PASSWORDS_DIFFER = "De to nye adgangskoder er ikke ens.";
export const PASSWORD_CHANGED = "Adgangskoden er skiftet. Andre enheder er logget ud.";
export const SAVED = "Gemt.";

export const EMPTY_PASSWORD_FORM = { currentPassword: "", newPassword: "", repeatPassword: "" };
