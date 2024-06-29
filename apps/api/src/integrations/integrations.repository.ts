import {
  type IntegrationProvider,
  type IntegrationSettings,
  type IntegrationSettingsOption,
  type IntegrationSyncKind,
  SYNC_LOG_LIMIT,
} from "@kept/contracts";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";

export interface SavedAccount {
  accountLabel: string;
  credentials: Uint8Array<ArrayBuffer> | null;
  keyHint: string | null;
  options: { salesAccounts: IntegrationSettingsOption[]; vatCodes: IntegrationSettingsOption[] };
}

export interface SyncEntry {
  kind: IntegrationSyncKind;
  detail: string | null;
  test: boolean;
}

@Injectable()
export class IntegrationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** The organization's connected providers, on integrations (organization_id, provider). */
  list(organizationId: string) {
    return this.prisma.integration.findMany({
      where: { organizationId },
      select: { provider: true, accountLabel: true, keyHint: true, lastSyncedAt: true },
    });
  }

  find(organizationId: string, provider: IntegrationProvider) {
    return this.prisma.integration.findUnique({
      where: { organizationId_provider: { organizationId, provider } },
    });
  }

  /** Saves the connected account and logs it in one transaction; reconnecting keeps the settings. */
  async connect(
    organizationId: string,
    provider: IntegrationProvider,
    account: SavedAccount,
    settings: IntegrationSettings,
    test: boolean,
  ): Promise<void> {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.integration.upsert({
        where: { organizationId_provider: { organizationId, provider } },
        create: {
          organizationId,
          provider,
          ...account,
          settings,
          connectedAt: now,
          lastSyncedAt: now,
        },
        update: { ...account, connectedAt: now, lastSyncedAt: now },
      }),
      this.prisma.integrationSyncEntry.create({
        data: {
          organizationId,
          provider,
          kind: "connected",
          detail: account.accountLabel,
          test,
          at: now,
        },
      }),
    ]);
  }

  /** Stores the freshly read account names and options and logs the sync. */
  async synced(
    organizationId: string,
    provider: IntegrationProvider,
    account: Pick<SavedAccount, "accountLabel" | "options">,
    test: boolean,
  ): Promise<void> {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.integration.update({
        where: { organizationId_provider: { organizationId, provider } },
        data: { ...account, lastSyncedAt: now },
      }),
      this.prisma.integrationSyncEntry.create({
        data: {
          organizationId,
          provider,
          kind: "synced",
          detail: account.accountLabel,
          test,
          at: now,
        },
      }),
    ]);
  }

  async updateSettings(
    organizationId: string,
    provider: IntegrationProvider,
    settings: IntegrationSettings,
  ): Promise<void> {
    await this.prisma.integration.update({
      where: { organizationId_provider: { organizationId, provider } },
      data: { settings },
    });
  }

  /** Removes the connection and its keys; false when it wasn't connected. */
  async disconnect(organizationId: string, provider: IntegrationProvider): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.integration.deleteMany({ where: { organizationId, provider } });
      if (count === 0) return false;
      await tx.integrationSyncEntry.create({
        data: { organizationId, provider, kind: "disconnected" },
      });
      return true;
    });
  }

  async log(organizationId: string, provider: IntegrationProvider, entry: SyncEntry) {
    await this.prisma.integrationSyncEntry.create({ data: { organizationId, provider, ...entry } });
  }

  /** The newest entries, on integration_sync_entries (organization_id, id DESC). */
  syncLog(organizationId: string) {
    return this.prisma.integrationSyncEntry.findMany({
      where: { organizationId },
      orderBy: { id: "desc" },
      take: SYNC_LOG_LIMIT,
    });
  }
}
