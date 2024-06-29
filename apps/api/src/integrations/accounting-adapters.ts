import {
  CONNECTABLE_PROVIDERS,
  type ConnectableProvider,
  type IntegrationProvider,
} from "@kept/contracts";
import { Injectable } from "@nestjs/common";
import { env } from "../config/env.js";
import type { AccountingAdapter, GrantFlow, ProviderCredentials } from "./accounting-adapter.js";
import { DineroAdapter } from "./dinero-adapter.js";
import { EconomicAdapter } from "./economic-adapter.js";
import { PROVIDER_NAMES } from "./integrations.constants.js";
import { TestAccountingAdapter } from "./test-accounting-adapter.js";

export function isConnectable(provider: IntegrationProvider): provider is ConnectableProvider {
  return (CONNECTABLE_PROVIDERS as readonly IntegrationProvider[]).includes(provider);
}

export interface ChosenAdapter {
  adapter: AccountingAdapter;
  /** A test account stands in because the provider's keys aren't set. */
  test: boolean;
}

/**
 * Picks the adapter per provider. Dinero is real once the company has stored its own keys;
 * e-conomic once Kept's app tokens are in the environment. Without them a test account stands in.
 */
@Injectable()
export class AccountingAdapters {
  private readonly economic =
    env.INTEGRATION_SECRET && env.ECONOMIC_APP_PUBLIC_TOKEN && env.ECONOMIC_APP_SECRET_TOKEN
      ? new EconomicAdapter(env.ECONOMIC_APP_PUBLIC_TOKEN, env.ECONOMIC_APP_SECRET_TOKEN)
      : null;

  private readonly testAdapters: Record<ConnectableProvider, TestAccountingAdapter> = {
    dinero: new TestAccountingAdapter(PROVIDER_NAMES.dinero),
    economic: new TestAccountingAdapter(PROVIDER_NAMES.economic),
  };

  constructor(private readonly dinero: DineroAdapter) {}

  for(provider: ConnectableProvider, credentials: ProviderCredentials | null): ChosenAdapter {
    if (provider === "dinero" && credentials) return { adapter: this.dinero, test: false };
    if (provider === "economic" && this.economic) return { adapter: this.economic, test: false };
    return { adapter: this.testAdapters[provider], test: true };
  }

  /** How e-conomic access is granted; Dinero is connected with keys instead. */
  grantFlow(): { flow: GrantFlow; test: boolean } {
    return this.economic
      ? { flow: this.economic, test: false }
      : { flow: this.testAdapters.economic, test: true };
  }
}
