import { createHash } from "node:crypto";
import type { IntegrationSettings, InvoiceParty } from "@kept/contracts";
import { Injectable } from "@nestjs/common";
import { z } from "zod";
import {
  type AccountingAdapter,
  type BookedInvoice,
  type InvoiceToBook,
  type ProductToCreate,
  type ProviderAccount,
  ProviderAuthError,
  type ProviderCredentials,
} from "./accounting-adapter.js";
import {
  DINERO_API_URL,
  DINERO_DEFAULT_SALES_ACCOUNT,
  DINERO_TOKEN_MARGIN_MS,
  DINERO_TOKEN_URL,
  DINERO_UNITS,
  DINERO_VAT_CODES,
  SALES_ACCOUNT_RANGE,
} from "./integrations.constants.js";
import { providerRequest } from "./provider-request.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const POSTAL_CITY = /^(\d{4})\s+(.+)$/;

/** Dinero answers in PascalCase on some endpoints and camelCase on others; read both as camelCase. */
function camelKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(camelKeys);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key.charAt(0).toLowerCase() + key.slice(1),
      entry,
    ]),
  );
}

function dineroAnswer<Schema extends z.ZodType>(schema: Schema) {
  return z.preprocess(camelKeys, schema);
}

const TokenAnswer = z.object({ access_token: z.string(), expires_in: z.number() });
const Organizations = dineroAnswer(z.array(z.object({ id: z.number(), name: z.string() })));
const Accounts = dineroAnswer(z.array(z.object({ accountNumber: z.number(), name: z.string() })));
const CreatedContact = dineroAnswer(z.object({ contactGuid: z.string() }));
const CreatedInvoice = dineroAnswer(z.object({ guid: z.string(), timeStamp: z.string() }));
const BookedAnswer = z.unknown();
const CreatedProduct = dineroAnswer(z.object({ productGuid: z.string() }));

/** Dinero's "personlig integration": the company's own client and API key. */
export const DineroCredentials = z.object({
  clientId: z.string(),
  clientSecret: z.string(),
  apiKey: z.string(),
});
type DineroCredentials = z.infer<typeof DineroCredentials>;

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

function cacheKey(credentials: DineroCredentials): string {
  return createHash("sha256")
    .update(`${credentials.clientId}:${credentials.clientSecret}:${credentials.apiKey}`)
    .digest("hex");
}

function contactBody(buyer: InvoiceParty) {
  const postal = buyer.addressLines.map((line) => POSTAL_CITY.exec(line)).find(Boolean);
  const street = buyer.addressLines.find((line) => !POSTAL_CITY.test(line)) ?? null;
  return {
    Name: buyer.name,
    CountryKey: "DK",
    IsPerson: buyer.vatNumber === null,
    VatNumber: buyer.vatNumber,
    Email: buyer.email,
    Street: street,
    ZipCode: postal?.[1] ?? null,
    City: postal?.[2] ?? null,
    AttPerson: buyer.attention,
  };
}

/**
 * Dinero's public API with a company's own keys. Access tokens live an hour and come without a
 * refresh token, so one is kept in memory per set of keys and fetched again when it runs out.
 */
@Injectable()
export class DineroAdapter implements AccountingAdapter {
  private readonly tokens = new Map<string, CachedToken>();

  async account(stored: ProviderCredentials | null): Promise<ProviderAccount> {
    const credentials = DineroCredentials.parse(stored);
    const organization = await this.organization(credentials);
    const accounts = await this.get(credentials, `/${organization.id}/accounts/entry`, Accounts);

    return {
      accountLabel: organization.name,
      salesAccounts: accounts
        .filter(
          (account) =>
            account.accountNumber >= SALES_ACCOUNT_RANGE.from &&
            account.accountNumber <= SALES_ACCOUNT_RANGE.to,
        )
        .map((account) => ({
          id: String(account.accountNumber),
          label: `${account.accountNumber} – ${account.name}`,
        })),
      vatCodes: DINERO_VAT_CODES,
    };
  }

  /** Creates the invoice in Dinero (and the customer's contact the first time) and books it. */
  async bookInvoice(
    stored: ProviderCredentials | null,
    invoice: InvoiceToBook,
    settings: IntegrationSettings,
  ): Promise<BookedInvoice> {
    const credentials = DineroCredentials.parse(stored);
    const organization = await this.organization(credentials);
    const path = `/${organization.id}`;

    const contactId =
      invoice.contactId ??
      (await this.post(credentials, `${path}/contacts`, contactBody(invoice.buyer), CreatedContact))
        .contactGuid;

    const accountNumber = Number(settings.salesAccountId) || DINERO_DEFAULT_SALES_ACCOUNT;
    const created = await this.post(
      credentials,
      `${path}/invoices`,
      {
        ContactGuid: contactId,
        Date: invoice.issuedOn,
        Currency: "DKK",
        Language: "da-DK",
        PaymentConditionType: "Netto",
        PaymentConditionNumberOfDays: Math.round(
          (Date.parse(invoice.dueOn) - Date.parse(invoice.issuedOn)) / DAY_MS,
        ),
        Comment: invoice.note,
        Description: `Faktura ${invoice.number}`,
        ShowLinesInclVat: false,
        ProductLines: invoice.lines.map((line) => ({
          Description: line.description,
          Quantity: line.quantity,
          AccountNumber: accountNumber,
          Unit: DINERO_UNITS[line.unit],
          BaseAmountValue: line.unitPrice / 100,
          Discount: 0,
          LineType: "Product",
        })),
      },
      CreatedInvoice,
    );
    await this.post(
      credentials,
      `${path}/invoices/${created.guid}/book`,
      { Timestamp: created.timeStamp },
      BookedAnswer,
    );
    return { contactId };
  }

  async createProduct(
    stored: ProviderCredentials | null,
    product: ProductToCreate,
    settings: IntegrationSettings,
  ): Promise<string> {
    const credentials = DineroCredentials.parse(stored);
    const organization = await this.organization(credentials);
    const created = await this.post(
      credentials,
      `/${organization.id}/products`,
      {
        Name: product.name,
        BaseAmountValue: product.unitPrice / 100,
        Quantity: 1,
        AccountNumber: Number(settings.salesAccountId) || DINERO_DEFAULT_SALES_ACCOUNT,
        Unit: DINERO_UNITS[product.unit],
        ExternalReference: product.id,
      },
      CreatedProduct,
    );
    return created.productGuid;
  }

  private async organization(credentials: DineroCredentials) {
    const [organization] = await this.get(
      credentials,
      "/organizations?fields=Name,Id",
      Organizations,
    );
    if (!organization)
      throw new ProviderAuthError("The Dinero keys give access to no organization");
    return organization;
  }

  private async accessToken(credentials: DineroCredentials): Promise<string> {
    const key = cacheKey(credentials);
    const cached = this.tokens.get(key);
    if (cached && cached.expiresAt - DINERO_TOKEN_MARGIN_MS > Date.now()) return cached.accessToken;

    const basic = Buffer.from(`${credentials.clientId}:${credentials.clientSecret}`).toString(
      "base64",
    );
    const answer = await providerRequest(
      DINERO_TOKEN_URL,
      {
        method: "POST",
        headers: {
          authorization: `Basic ${basic}`,
          "content-type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "password",
          scope: "read write",
          username: credentials.apiKey,
          password: credentials.apiKey,
        }),
      },
      TokenAnswer,
    );
    this.tokens.set(key, {
      accessToken: answer.access_token,
      expiresAt: Date.now() + answer.expires_in * 1000,
    });
    return answer.access_token;
  }

  private async get<T>(credentials: DineroCredentials, path: string, schema: z.ZodType<T>) {
    const accessToken = await this.accessToken(credentials);
    return providerRequest(
      `${DINERO_API_URL}${path}`,
      { headers: { authorization: `Bearer ${accessToken}` } },
      schema,
    );
  }

  private async post<T>(
    credentials: DineroCredentials,
    path: string,
    body: object,
    schema: z.ZodType<T>,
  ) {
    const accessToken = await this.accessToken(credentials);
    return providerRequest(
      `${DINERO_API_URL}${path}`,
      {
        method: "POST",
        headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
        body: JSON.stringify(body),
      },
      schema,
    );
  }
}
