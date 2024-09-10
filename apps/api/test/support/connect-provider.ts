import type { ConnectableProvider } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { PrismaService } from "../../src/infra/prisma.service.js";
import type { TestAccount } from "./sign-up.js";

/** Marks `provider` as connected for the account's organization, without calling the provider. */
export async function connectProvider(
  app: NestFastifyApplication,
  account: TestAccount,
  provider: ConnectableProvider,
): Promise<void> {
  await app.get(PrismaService).integration.create({
    data: {
      organizationId: account.session.user.organization.id,
      provider,
      accountLabel: "Testkonto",
    },
  });
}
