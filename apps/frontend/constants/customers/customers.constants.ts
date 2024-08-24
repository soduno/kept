import type { CustomerKind, IntegrationProvider, PaymentTerms } from "@kept/contracts";
import type { CustomerFormValues } from "@/types/customers";

export const CUSTOMER_KINDS: readonly { value: CustomerKind; label: string }[] = [
  { value: "business", label: "Erhverv" },
  { value: "association", label: "Forening" },
  { value: "private", label: "Privat" },
];

/** "Erhverv" covers every customer that isn't private, associations included. */
export const CUSTOMER_FILTERS = [
  { value: "all", label: "Alle" },
  { value: "business", label: "Erhverv" },
  { value: "private", label: "Privat" },
] as const;

export const AVATAR_TINTS = ["teal", "blue", "amber", "violet", "rose", "sage"] as const;

export const PAYMENT_TERM_OPTIONS: readonly { value: PaymentTerms; label: string }[] = [
  { value: "on_booking", label: "Betaling ved booking" },
  { value: "net_8", label: "Netto 8 dage" },
  { value: "net_14", label: "Netto 14 dage" },
  { value: "net_30", label: "Netto 30 dage" },
  { value: "current_month_30", label: "Løbende måned + 30" },
];

export const PROVIDER_LABELS: Record<IntegrationProvider, string> = {
  dinero: "Dinero",
  economic: "e-conomic",
  billy: "Billy",
  uniconta: "Uniconta",
  mobilepay: "MobilePay",
  stripe: "Stripe",
  google_calendar: "Google Kalender",
  outlook: "Outlook",
};

export const NEW_CUSTOMER_FORM: CustomerFormValues = {
  name: "",
  kind: "business",
  email: "",
  phone: "",
  address: "",
  postalCity: "",
  cvr: "",
  ean: "",
  paymentTerms: "net_8",
};

/** Waits this long after the last keystroke before searching. */
export const SEARCH_DEBOUNCE_MS = 250;
