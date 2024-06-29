import type {
  IntegrationSettings,
  IntegrationSettingsOption,
  InvoiceLineUnit,
  InvoiceParty,
  IsoDate,
  Money,
} from "@kept/contracts";

/** Keys or tokens an adapter needs; stored encrypted, never sent to clients. */
export type ProviderCredentials = Record<string, string>;

/** What a grant provider sent the browser back with: OAuth providers a code, e-conomic a token. */
export interface ProviderGrant {
  code: string | null;
  token: string | null;
}

export interface ProviderAccount {
  accountLabel: string;
  salesAccounts: IntegrationSettingsOption[];
  vatCodes: IntegrationSettingsOption[];
}

export interface InvoiceLineToBook {
  description: string;
  quantity: number;
  unit: InvoiceLineUnit;
  /** Excluding VAT. */
  unitPrice: Money;
  vatRatePercent: number;
}

export interface InvoiceToBook {
  number: string;
  issuedOn: IsoDate;
  dueOn: IsoDate;
  note: string;
  buyer: InvoiceParty;
  /** The customer's contact in this provider, when one was made before. */
  contactId: string | null;
  lines: InvoiceLineToBook[];
}

export interface BookedInvoice {
  /** The customer's contact in the provider, kept so the next invoice reuses it. */
  contactId: string;
}

export interface ProductToCreate {
  /** Kept's product id, so the item can be traced back. */
  id: string;
  name: string;
  unit: InvoiceLineUnit;
  /** Excluding VAT. */
  unitPrice: Money;
}

export interface AccountingAdapter {
  /** Checks the credentials and reads the account's name, sales accounts and VAT codes. */
  account(credentials: ProviderCredentials | null): Promise<ProviderAccount>;
  bookInvoice(
    credentials: ProviderCredentials | null,
    invoice: InvoiceToBook,
    settings: IntegrationSettings,
  ): Promise<BookedInvoice>;
  /** Creates the product as an item and answers the item's id in the provider. */
  createProduct(
    credentials: ProviderCredentials | null,
    product: ProductToCreate,
    settings: IntegrationSettings,
  ): Promise<string>;
}

/** Providers connected by sending the user there to grant access, like e-conomic. */
export interface GrantFlow {
  /** Where to send the browser; the provider sends it back to `callbackUrl` with `state`. */
  authorizeUrl(state: string, callbackUrl: string): string;
  /** The credentials to store from what the provider sent back. */
  credentials(grant: ProviderGrant, callbackUrl: string): Promise<ProviderCredentials | null>;
}

/** The provider failed or answered something unexpected; the message goes to the sync log. */
export class ProviderError extends Error {}

/** The provider refused the credentials. */
export class ProviderAuthError extends ProviderError {}
