import {
  type ConnectableProvider,
  type ConnectDineroBody,
  INTEGRATION_PROVIDERS,
  type IntegrationCallbackQuery,
  type IntegrationConnectDto,
  type IntegrationDetailDto,
  type IntegrationDto,
  type IntegrationProvider,
  type IntegrationSettings,
  IntegrationSettingsOption,
  type IntegrationSyncEntryDto,
  UpdateIntegrationSettingsBody,
} from "@kept/contracts";
import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { z } from "zod";
import { env } from "../config/env.js";
import {
  type BookedInvoice,
  type InvoiceToBook,
  type ProductToCreate,
  type ProviderAccount,
  ProviderAuthError,
  type ProviderCredentials,
} from "./accounting-adapter.js";
import { AccountingAdapters, isConnectable } from "./accounting-adapters.js";
import { ConnectState } from "./connect-state.js";
import { CredentialCipher } from "./credential-cipher.js";
import {
  API_PUBLIC_URL,
  CONNECTION_METHOD,
  DEFAULT_INTEGRATION_SETTINGS,
  INTEGRATIONS_PAGE_PATH,
  KEY_HINT_LENGTH,
} from "./integrations.constants.js";
import { IntegrationsRepository } from "./integrations.repository.js";

const StoredOptions = z.object({
  salesAccounts: z.array(IntegrationSettingsOption),
  vatCodes: z.array(IntegrationSettingsOption),
});

interface ConnectionRow {
  accountLabel: string | null;
  keyHint: string | null;
  lastSyncedAt: Date | null;
}

function callbackUrl(provider: ConnectableProvider): string {
  return `${API_PUBLIC_URL}/integrations/${provider}/callback`;
}

/** The integrations page, opened on the provider, with what went wrong if anything did. */
function pageUrl(provider: IntegrationProvider, error: string | null): string {
  const url = new URL(INTEGRATIONS_PAGE_PATH, env.APP_URL);
  url.searchParams.set("provider", provider);
  if (error) url.searchParams.set("error", error);
  return url.href;
}

function storedSettings(settings: unknown): IntegrationSettings {
  const parsed = UpdateIntegrationSettingsBody.safeParse(settings);
  return parsed.success ? parsed.data : DEFAULT_INTEGRATION_SETTINGS;
}

function storedOptions(options: unknown) {
  const parsed = StoredOptions.safeParse(options);
  return parsed.success ? parsed.data : { salesAccounts: [], vatCodes: [] };
}

function optionsOf(account: ProviderAccount) {
  return { salesAccounts: account.salesAccounts, vatCodes: account.vatCodes };
}

function toDto(provider: IntegrationProvider, row: ConnectionRow | null): IntegrationDto {
  return {
    provider,
    available: isConnectable(provider),
    connectionMethod: isConnectable(provider) ? CONNECTION_METHOD[provider] : null,
    connected: row !== null,
    keyHint: row?.keyHint ?? null,
    accountLabel: row?.accountLabel ?? null,
    lastSyncedAt: row?.lastSyncedAt?.toISOString() ?? null,
  };
}

@Injectable()
export class IntegrationsService {
  private readonly logger = new Logger(IntegrationsService.name);

  constructor(
    private readonly integrationsRepository: IntegrationsRepository,
    private readonly adapters: AccountingAdapters,
    private readonly cipher: CredentialCipher,
    private readonly connectState: ConnectState,
  ) {}

  async list(organizationId: string): Promise<IntegrationDto[]> {
    const connected = await this.integrationsRepository.list(organizationId);
    return INTEGRATION_PROVIDERS.map((provider) =>
      toDto(provider, connected.find((row) => row.provider === provider) ?? null),
    );
  }

  async detail(
    organizationId: string,
    provider: IntegrationProvider,
  ): Promise<IntegrationDetailDto> {
    const row = await this.integrationsRepository.find(organizationId, provider);
    if (!row) {
      return {
        ...toDto(provider, null),
        settings: DEFAULT_INTEGRATION_SETTINGS,
        salesAccounts: [],
        vatCodes: [],
      };
    }
    return {
      ...toDto(provider, row),
      settings: storedSettings(row.settings),
      ...storedOptions(row.options),
    };
  }

  /** Tries the company's Dinero keys at once and stores them encrypted when Dinero takes them. */
  async connectDinero(
    organizationId: string,
    body: ConnectDineroBody,
  ): Promise<IntegrationDetailDto> {
    const credentials = this.cipher.encrypt(body);
    const { adapter } = this.adapters.for("dinero", body);

    let account: ProviderAccount;
    try {
      account = await adapter.account(body);
    } catch (error) {
      this.logger.warn(`Dinero refused keys for ${organizationId}: ${String(error)}`);
      if (error instanceof ProviderAuthError) {
        throw new BadRequestException("invalid_provider_keys");
      }
      throw new BadGatewayException("provider_unavailable");
    }

    await this.integrationsRepository.connect(
      organizationId,
      "dinero",
      {
        accountLabel: account.accountLabel,
        credentials,
        keyHint: body.apiKey.slice(-KEY_HINT_LENGTH),
        options: optionsOf(account),
      },
      DEFAULT_INTEGRATION_SETTINGS,
      false,
    );
    return this.detail(organizationId, "dinero");
  }

  connect(organizationId: string, provider: IntegrationProvider): IntegrationConnectDto {
    if (this.connectable(provider) !== "economic") {
      throw new BadRequestException("connect_with_keys");
    }
    const state = this.connectState.issue(organizationId, "economic");
    const { flow } = this.adapters.grantFlow();
    return { url: flow.authorizeUrl(state, callbackUrl("economic")) };
  }

  /** Finishes a grant when the provider sends the browser back; answers where to send it next. */
  async finishConnect(
    provider: IntegrationProvider,
    query: IntegrationCallbackQuery,
  ): Promise<string> {
    const connectable = this.connectable(provider);
    const organizationId = this.connectState.verify(query.state, connectable);
    if (!organizationId) return pageUrl(provider, "connect_expired");
    if (query.error) return pageUrl(provider, "connect_declined");

    const { flow, test } = this.adapters.grantFlow();
    try {
      const grant = { code: query.code ?? null, token: query.token ?? null };
      const credentials = await flow.credentials(grant, callbackUrl(connectable));
      const account = await this.adapters
        .for(connectable, credentials)
        .adapter.account(credentials);
      await this.integrationsRepository.connect(
        organizationId,
        provider,
        {
          accountLabel: account.accountLabel,
          credentials: credentials && this.cipher.encrypt(credentials),
          keyHint: null,
          options: optionsOf(account),
        },
        DEFAULT_INTEGRATION_SETTINGS,
        test,
      );
      return pageUrl(provider, null);
    } catch (error) {
      await this.recordFailure(organizationId, provider, error, test);
      return pageUrl(provider, "connect_failed");
    }
  }

  async sync(organizationId: string, provider: IntegrationProvider): Promise<IntegrationDetailDto> {
    const connectable = this.connectable(provider);
    const row = await this.integrationsRepository.find(organizationId, provider);
    if (!row) throw new NotFoundException("integration_not_connected");

    const credentials = this.credentialsOf(row.credentials);
    const { adapter, test } = this.adapters.for(connectable, credentials);
    try {
      const account = await adapter.account(credentials);
      await this.integrationsRepository.synced(
        organizationId,
        provider,
        { accountLabel: account.accountLabel, options: optionsOf(account) },
        test,
      );
    } catch (error) {
      await this.recordFailure(organizationId, provider, error, test);
      throw new BadGatewayException("sync_failed");
    }
    return this.detail(organizationId, provider);
  }

  /**
   * Books an issued invoice in the provider: for real when the company's keys are stored,
   * otherwise on a test account. Either way the sync log shows it.
   */
  async bookInvoice(
    organizationId: string,
    provider: ConnectableProvider,
    invoice: InvoiceToBook,
  ): Promise<BookedInvoice> {
    const row = await this.integrationsRepository.find(organizationId, provider);
    const credentials = this.credentialsOf(row?.credentials ?? null);
    const { adapter, test } = this.adapters.for(provider, credentials);

    try {
      const booked = await adapter.bookInvoice(credentials, invoice, storedSettings(row?.settings));
      await this.integrationsRepository.log(organizationId, provider, {
        kind: "invoice_booked",
        detail: invoice.number,
        test,
      });
      return booked;
    } catch (error) {
      await this.recordFailure(organizationId, provider, error, test);
      throw new BadGatewayException("booking_failed");
    }
  }

  /**
   * Creates a product as an item in the provider and answers its id there. A failure only goes
   * to the sync log and answers null: the product is saved in Kept either way.
   */
  async createProduct(
    organizationId: string,
    provider: ConnectableProvider,
    product: ProductToCreate,
  ): Promise<string | null> {
    const row = await this.integrationsRepository.find(organizationId, provider);
    if (!row) return null;
    const credentials = this.credentialsOf(row.credentials);
    const { adapter, test } = this.adapters.for(provider, credentials);

    try {
      const itemId = await adapter.createProduct(
        credentials,
        product,
        storedSettings(row.settings),
      );
      await this.integrationsRepository.log(organizationId, provider, {
        kind: "product_created",
        detail: product.name,
        test,
      });
      return itemId;
    } catch (error) {
      await this.recordFailure(organizationId, provider, error, test);
      return null;
    }
  }

  async updateSettings(
    organizationId: string,
    provider: IntegrationProvider,
    settings: IntegrationSettings,
  ): Promise<IntegrationDetailDto> {
    const row = await this.integrationsRepository.find(organizationId, provider);
    if (!row) throw new NotFoundException("integration_not_connected");
    await this.integrationsRepository.updateSettings(organizationId, provider, settings);
    return this.detail(organizationId, provider);
  }

  /** Disconnecting deletes the stored keys with the connection. */
  async disconnect(organizationId: string, provider: IntegrationProvider): Promise<void> {
    const disconnected = await this.integrationsRepository.disconnect(organizationId, provider);
    if (!disconnected) throw new NotFoundException("integration_not_connected");
  }

  async syncLog(organizationId: string): Promise<IntegrationSyncEntryDto[]> {
    const entries = await this.integrationsRepository.syncLog(organizationId);
    return entries.map((entry) => ({
      id: entry.id,
      provider: entry.provider,
      kind: entry.kind,
      detail: entry.detail,
      test: entry.test,
      at: entry.at.toISOString(),
    }));
  }

  private connectable(provider: IntegrationProvider): ConnectableProvider {
    if (!isConnectable(provider)) throw new NotFoundException("provider_not_available");
    return provider;
  }

  private credentialsOf(stored: Uint8Array | null): ProviderCredentials | null {
    return stored ? this.cipher.decrypt(stored) : null;
  }

  /** The provider failed: the sync log shows it, the API log keeps why. */
  private async recordFailure(
    organizationId: string,
    provider: IntegrationProvider,
    error: unknown,
    test: boolean,
  ): Promise<void> {
    const detail = error instanceof Error ? error.message : null;
    this.logger.warn(`${provider} failed for ${organizationId}: ${detail}`);
    await this.integrationsRepository.log(organizationId, provider, {
      kind: "sync_failed",
      detail,
      test,
    });
  }
}
