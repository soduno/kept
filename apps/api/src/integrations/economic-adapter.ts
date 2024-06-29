import { z } from "zod";
import {
  type AccountingAdapter,
  type BookedInvoice,
  type GrantFlow,
  type ProviderAccount,
  type ProviderCredentials,
  ProviderError,
  type ProviderGrant,
} from "./accounting-adapter.js";
import {
  ECONOMIC_API_URL,
  ECONOMIC_GRANT_URL,
  ECONOMIC_PAGE_SIZE,
  SALES_ACCOUNT_RANGE,
} from "./integrations.constants.js";
import { providerRequest } from "./provider-request.js";

const Self = z.object({
  agreementNumber: z.number(),
  company: z.object({ name: z.string() }),
});

const Accounts = z.object({
  collection: z.array(
    z.object({ accountNumber: z.number(), name: z.string(), accountType: z.string() }),
  ),
});

const VatAccounts = z.object({
  collection: z.array(z.object({ vatCode: z.string(), name: z.string() })),
});

const EconomicCredentials = z.object({ agreementGrantToken: z.string() });

/**
 * e-conomic's app grant: the user approves Kept's app and e-conomic sends a grant token back.
 * The token doesn't expire, so there is nothing to renew.
 */
export class EconomicAdapter implements AccountingAdapter, GrantFlow {
  constructor(
    private readonly appPublicToken: string,
    private readonly appSecretToken: string,
  ) {}

  /** e-conomic passes no state along, so it rides on the redirect URL itself. */
  authorizeUrl(state: string, callbackUrl: string): string {
    const redirectUrl = new URL(callbackUrl);
    redirectUrl.searchParams.set("state", state);

    const url = new URL(ECONOMIC_GRANT_URL);
    url.searchParams.set("appPublicToken", this.appPublicToken);
    url.searchParams.set("redirectUrl", redirectUrl.href);
    url.searchParams.set("locale", "da-DK");
    return url.href;
  }

  async credentials(grant: ProviderGrant): Promise<ProviderCredentials> {
    if (!grant.token) throw new ProviderError("e-conomic sent no grant token");
    return { agreementGrantToken: grant.token };
  }

  async account(stored: ProviderCredentials | null): Promise<ProviderAccount> {
    const { agreementGrantToken } = EconomicCredentials.parse(stored);
    const [self, accounts, vatAccounts] = await Promise.all([
      this.get("/self", agreementGrantToken, Self),
      this.get(`/accounts?pagesize=${ECONOMIC_PAGE_SIZE}`, agreementGrantToken, Accounts),
      this.get(`/vat-accounts?pagesize=${ECONOMIC_PAGE_SIZE}`, agreementGrantToken, VatAccounts),
    ]);

    return {
      accountLabel: `${self.company.name} · aftale ${self.agreementNumber}`,
      salesAccounts: accounts.collection
        .filter(
          (account) =>
            account.accountType === "profitAndLoss" &&
            account.accountNumber >= SALES_ACCOUNT_RANGE.from &&
            account.accountNumber <= SALES_ACCOUNT_RANGE.to,
        )
        .map((account) => ({
          id: String(account.accountNumber),
          label: `${account.accountNumber} – ${account.name}`,
        })),
      vatCodes: vatAccounts.collection.map((vat) => ({
        id: vat.vatCode,
        label: `${vat.vatCode} – ${vat.name}`,
      })),
    };
  }

  async bookInvoice(): Promise<BookedInvoice> {
    throw new ProviderError("Booking invoices in e-conomic is not built yet");
  }

  async createProduct(): Promise<string> {
    throw new ProviderError("Creating items in e-conomic is not built yet");
  }

  private get<T>(path: string, agreementGrantToken: string, schema: z.ZodType<T>) {
    return providerRequest(
      `${ECONOMIC_API_URL}${path}`,
      {
        headers: {
          "x-appsecrettoken": this.appSecretToken,
          "x-agreementgranttoken": agreementGrantToken,
        },
      },
      schema,
    );
  }
}
