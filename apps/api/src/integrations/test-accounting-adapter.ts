import { randomUUID } from "node:crypto";
import type {
  AccountingAdapter,
  BookedInvoice,
  GrantFlow,
  InvoiceToBook,
  ProviderAccount,
} from "./accounting-adapter.js";
import {
  TEST_ACCOUNT_CODE,
  TEST_SALES_ACCOUNTS,
  TEST_VAT_CODES,
} from "./integrations.constants.js";

/**
 * Stands in for a provider whose keys aren't set: granting access goes straight back to the
 * callback, and invoices and items are "created" on a test account, so every flow works without real keys.
 */
export class TestAccountingAdapter implements AccountingAdapter, GrantFlow {
  constructor(private readonly providerName: string) {}

  authorizeUrl(state: string, callbackUrl: string): string {
    const url = new URL(callbackUrl);
    url.searchParams.set("state", state);
    url.searchParams.set("code", TEST_ACCOUNT_CODE);
    return url.href;
  }

  async credentials(): Promise<null> {
    return null;
  }

  async account(): Promise<ProviderAccount> {
    return {
      accountLabel: `Testkonto i ${this.providerName}`,
      salesAccounts: TEST_SALES_ACCOUNTS,
      vatCodes: TEST_VAT_CODES,
    };
  }

  async bookInvoice(_credentials: null, invoice: InvoiceToBook): Promise<BookedInvoice> {
    return { contactId: invoice.contactId ?? `test-${randomUUID()}` };
  }

  async createProduct(): Promise<string> {
    return `test-${randomUUID()}`;
  }
}
