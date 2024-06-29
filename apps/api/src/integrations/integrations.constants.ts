import type {
  ConnectableProvider,
  ConnectionMethod,
  IntegrationSettings,
  IntegrationSettingsOption,
  InvoiceLineUnit,
} from "@kept/contracts";
import { env } from "../config/env.js";

export const PROVIDER_NAMES: Record<ConnectableProvider, string> = {
  dinero: "Dinero",
  economic: "e-conomic",
};

export const CONNECTION_METHOD: Record<ConnectableProvider, ConnectionMethod> = {
  dinero: "keys",
  economic: "grant",
};

/** Providers send the browser back here, through the same /api proxy the app uses. */
export const API_PUBLIC_URL = env.API_PUBLIC_URL ?? new URL("/api", env.APP_URL).href;

/** The app page the browser lands on after connecting. */
export const INTEGRATIONS_PAGE_PATH = "/integrations";

/** How long the user has to grant access at the provider. */
export const CONNECT_STATE_TTL_SECONDS = 15 * 60;

/** A provider answering 429 is asked again this many times, waiting longer each time. */
export const PROVIDER_RETRIES = 3;
export const PROVIDER_BACKOFF_MS = 1000;

export const KEY_HINT_LENGTH = 4;

export const DEFAULT_INTEGRATION_SETTINGS: IntegrationSettings = {
  salesAccountId: "",
  vatCodeId: "",
  numbering: "kept",
  syncCustomers: true,
  syncProducts: true,
  autoBookInvoices: false,
  fetchPaymentStatus: true,
};

export const TEST_ACCOUNT_CODE = "test-account";

export const TEST_SALES_ACCOUNTS: IntegrationSettingsOption[] = [
  { id: "1010", label: "1010 – Salg af ydelser" },
  { id: "1020", label: "1020 – Salg af varer" },
];

export const TEST_VAT_CODES: IntegrationSettingsOption[] = [
  { id: "U25", label: "Salgsmoms 25 %" },
  { id: "none", label: "Momsfri" },
];

/** Sales accounts sit in 1000–1999 in both Dinero's and e-conomic's standard chart of accounts. */
export const SALES_ACCOUNT_RANGE = { from: 1000, to: 1999 };

/** Dinero's standard sales account, used until another is picked in the settings. */
export const DINERO_DEFAULT_SALES_ACCOUNT = 1000;

export const DINERO_TOKEN_URL = "https://authz.dinero.dk/dineroapi/oauth/token";
export const DINERO_API_URL = "https://api.dinero.dk/v1";

/** A cached access token is renewed this long before Dinero would expire it. */
export const DINERO_TOKEN_MARGIN_MS = 60 * 1000;

/** Dinero's VAT codes are fixed, not read from the organization. */
export const DINERO_VAT_CODES: IntegrationSettingsOption[] = [
  { id: "U25", label: "Salgsmoms 25 %" },
  { id: "none", label: "Momsfri" },
];

export const DINERO_UNITS: Record<InvoiceLineUnit, string> = {
  "stk.": "parts",
  timer: "hours",
  dage: "day",
  "pers.": "parts",
};

export const ECONOMIC_GRANT_URL = "https://secure.e-conomic.com/secure/api1/requestaccess.ashx";
export const ECONOMIC_API_URL = "https://restapi.e-conomic.com";
export const ECONOMIC_PAGE_SIZE = 1000;
