import type {
  ConnectDineroBody,
  IntegrationProvider,
  IntegrationSyncKind,
  InvoiceNumbering,
} from "@kept/contracts";
import type { IntegrationPresentation, SyncOptionKey } from "@/types/integrations";

/** Each provider has a `provider-<name>` colour token for its mark. */
export const INTEGRATION_PRESENTATION: Record<IntegrationProvider, IntegrationPresentation> = {
  dinero: {
    name: "Dinero",
    monogram: "D",
    description: "Fakturaer, kunder, produkter",
    group: "accounting",
  },
  economic: {
    name: "e-conomic",
    monogram: "e",
    description: "Fakturaer, kunder, kassekladde",
    group: "accounting",
  },
  billy: { name: "Billy", monogram: "B", description: "Fakturaer og kunder", group: "accounting" },
  uniconta: {
    name: "Uniconta",
    monogram: "U",
    description: "Fakturaer og debitorer",
    group: "accounting",
  },
  mobilepay: {
    name: "MobilePay",
    monogram: "M",
    description: "Forudbetaling ved booking",
    group: "other",
  },
  stripe: { name: "Stripe", monogram: "S", description: "Kortbetaling online", group: "other" },
  google_calendar: {
    name: "Google Kalender",
    monogram: "G",
    description: "Vis bookinger i kalenderen",
    group: "other",
  },
  outlook: {
    name: "Outlook",
    monogram: "O",
    description: "Synk medarbejderkalendere",
    group: "other",
  },
};

export const INITIAL_PROVIDER: IntegrationProvider = "dinero";

export const NUMBERING_OPTIONS: { value: InvoiceNumbering; label: string }[] = [
  { value: "accounting", label: "Brug regnskabets nummerserie" },
  { value: "kept", label: "Brug Kept-nummerserie" },
];

export const SYNC_OPTIONS: { key: SyncOptionKey; label: string }[] = [
  { key: "syncCustomers", label: "Synkronisér kunder begge veje" },
  { key: "syncProducts", label: "Synkronisér produkter som varer" },
  { key: "autoBookInvoices", label: "Bogfør fakturaer automatisk" },
  { key: "fetchPaymentStatus", label: "Hent betalingsstatus tilbage" },
];

export const EMPTY_DINERO_KEYS: ConnectDineroBody = { clientId: "", clientSecret: "", apiKey: "" };

/** What the user reads when a provider sent them back with `?error=`. */
export const CONNECT_ERROR_MESSAGES: Record<string, string> = {
  connect_expired: "Forbindelsen tog for lang tid. Prøv igen.",
  connect_declined: "Adgangen blev ikke givet, så intet er forbundet.",
  connect_failed: "Forbindelsen kunne ikke gennemføres. Prøv igen om lidt.",
};

export const SYNC_KIND_TEXTS: Record<
  IntegrationSyncKind,
  (name: string, detail: string | null) => string
> = {
  connected: (name, detail) => `Forbundet til ${name}${detail ? `: ${detail}` : ""}`,
  synced: (name) => `Konti og momskoder hentet fra ${name}`,
  invoice_booked: (name, detail) => `Faktura ${detail ?? ""} bogført i ${name}`,
  product_created: (name, detail) => `${detail ?? "Produkt"} oprettet som vare i ${name}`,
  sync_failed: (name) => `Synkronisering med ${name} fejlede`,
  disconnected: (name) => `Forbindelsen til ${name} er afbrudt`,
};

export const TEST_ACCOUNT_SUFFIX = " (testkonto)";
