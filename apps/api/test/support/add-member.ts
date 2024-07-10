import type { MemberRole } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { AccessTokenService } from "../../src/auth/access-token.service.js";
import { PrismaService } from "../../src/infra/prisma.service.js";
import type { TestAccount } from "./sign-up.js";

/** Adds a user to the account's organization with `role`; there is no invite endpoint yet. */
export async function addMember(
  app: NestFastifyApplication,
  account: TestAccount,
  role: MemberRole,
  email = "anna@nordlys.dk",
): Promise<{ authorization: string }> {
  const organizationId = account.session.user.organization.id;
  const user = await app.get(PrismaService).user.create({
    data: {
      email,
      firstName: "Anna",
      passwordHash: "not-used",
      memberships: { create: { organizationId, role } },
    },
  });
  const token = app.get(AccessTokenService).issue(user.id, organizationId);
  return { authorization: `Bearer ${token}` };
}
