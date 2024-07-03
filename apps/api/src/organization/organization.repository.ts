import type { UpdateOrganizationBody } from "@kept/contracts";
import type { Prisma } from "@kept/db";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";

const ORGANIZATION_SELECT = {
  id: true,
  name: true,
  cvr: true,
  address: true,
  postalCity: true,
  invoiceEmail: true,
  bankRegNumber: true,
  bankAccountNumber: true,
  defaultPaymentTerms: true,
} satisfies Prisma.OrganizationSelect;

export type OrganizationRow = Prisma.OrganizationGetPayload<{ select: typeof ORGANIZATION_SELECT }>;

@Injectable()
export class OrganizationRepository {
  constructor(private readonly prisma: PrismaService) {}

  find(id: string): Promise<OrganizationRow> {
    return this.prisma.organization.findUniqueOrThrow({
      where: { id },
      select: ORGANIZATION_SELECT,
    });
  }

  update(id: string, body: UpdateOrganizationBody): Promise<OrganizationRow> {
    return this.prisma.organization.update({
      where: { id },
      data: body,
      select: ORGANIZATION_SELECT,
    });
  }

  /** Everyone in the organization, oldest first, on the memberships (organization_id) index. */
  members(organizationId: string) {
    return this.prisma.membership.findMany({
      where: { organizationId },
      orderBy: { createdAt: "asc" },
      select: {
        role: true,
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
  }
}
