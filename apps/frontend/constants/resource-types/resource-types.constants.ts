import type {
  AttributeKind,
  CreateResourceTypeBody,
  PriceUnit,
  RentalMode,
  UnitMode,
} from "@kept/contracts";

/** The attribute kinds a resource type's fields can have, in the order of the "Tilføj felt" palette. */
export const FIELD_KINDS: readonly { value: AttributeKind; label: string }[] = [
  { value: "text", label: "Tekst" },
  { value: "long_text", label: "Lang tekst" },
  { value: "number", label: "Tal" },
  { value: "money", label: "Beløb" },
  { value: "date", label: "Dato" },
  { value: "select", label: "Valgliste" },
  { value: "multi_select", label: "Flere valg" },
  { value: "boolean", label: "Ja/nej" },
  { value: "image", label: "Billede" },
  { value: "file", label: "Fil" },
  { value: "link", label: "Link" },
  { value: "relation", label: "Relation" },
];

export const RENTAL_MODE_OPTIONS: readonly { value: RentalMode; label: string }[] = [
  { value: "hourly", label: "Tidsrum (timer)" },
  { value: "daily", label: "Dage / perioder" },
  { value: "loan", label: "Udlån med returdato" },
];

export const UNIT_MODE_OPTIONS: readonly { value: UnitMode; label: string }[] = [
  { value: "unique", label: "Hvert eksemplar er unikt" },
  { value: "stock", label: "Antal på lager" },
];

/** The standard prices a type can give its products, in the order they are shown. */
export const PRICE_UNIT_OPTIONS: readonly { value: PriceUnit; label: string }[] = [
  { value: "hour", label: "Pris pr. time" },
  { value: "day", label: "Pris pr. dag" },
  { value: "week", label: "Pris pr. uge" },
  { value: "two_weeks", label: "Pris pr. 14 dage" },
  { value: "month", label: "Pris pr. måned" },
];

/** The turnaround choices under "Klargøring mellem udlejninger", in minutes. */
export const TURNAROUND_OPTIONS: readonly { value: number; label: string }[] = [
  { value: 0, label: "Ingen" },
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: 60, label: "1 time" },
  { value: 120, label: "2 timer" },
  { value: 240, label: "4 timer" },
  { value: 1440, label: "1 dag" },
];

export const TYPE_TONES = ["success", "notice", "info", "plum", "neutral"] as const;

export const FIELD_FLAGS = [
  { value: "required", label: "Påkrævet" },
  { value: "filterable", label: "Brug som filter" },
  { value: "public", label: "Vis for kunden" },
] as const;

/** A new select field starts with two options to rename, since it can't be saved without any. */
export const NEW_FIELD_OPTIONS = ["Mulighed 1", "Mulighed 2"];

export const NEW_RESOURCE_TYPE_NAME = "Ny ressourcetype";

export const NEW_RESOURCE_TYPE: Omit<CreateResourceTypeBody, "name"> = {
  rentalMode: "hourly",
  unitMode: "unique",
  attributes: [],
  priceUnits: ["hour"],
  rules: { defaultDurationMinutes: 60, minRentalDays: 1, deposit: null, turnaroundMinutes: 0 },
};

export const ORE_PER_KRONE = 100;
