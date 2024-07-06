import type {
  AccountingProvider,
  AttributeValues,
  ProductPrices,
  ProductStatus,
  VatClass,
} from "@kept/contracts";
import { Prisma } from "@kept/db";
import { ConflictException, Injectable } from "@nestjs/common";
import { isUniqueViolation } from "../common/prisma-errors.js";
import { PrismaService } from "../infra/prisma.service.js";

export interface NewProduct {
  resourceTypeId: string;
  name: string;
  attributes: AttributeValues;
  prices: ProductPrices;
  vatClass: VatClass;
  status: ProductStatus;
  showInOnlineBooking: boolean;
  tags: string[];
  accountingProviders: AccountingProvider[];
}

@Injectable()
export class ProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates the product and the resource it is booked through, and bumps the type's counter,
   * in one transaction.
   */
  create(organizationId: string, product: NewProduct) {
    return this.prisma.$transaction(async (tx) => {
      await tx.resourceType.update({
        where: { id: product.resourceTypeId },
        data: { resourceCount: { increment: 1 } },
      });
      const resource = await tx.resource.create({
        data: { organizationId, resourceTypeId: product.resourceTypeId, name: product.name },
        select: { id: true },
      });
      const created = await tx.product.create({
        data: {
          organizationId,
          ...product,
          resources: { create: { resourceId: resource.id } },
        },
        select: { id: true },
      });
      return { id: created.id, resourceId: resource.id };
    });
  }

  /** Adds the item's id in `provider` without touching the ids from other providers. */
  async saveAccountingId(productId: string, provider: AccountingProvider, itemId: string) {
    await this.prisma.$executeRaw`
      UPDATE products
      SET accounting_ids = accounting_ids || jsonb_build_object(${provider}::text, ${itemId}::text)
      WHERE id = ${productId}::uuid
    `;
  }

  /**
   * The first of `values` another product of the type already has, through the GIN index on
   * products.attributes; null when all are free.
   */
  async takenUniqueKey(
    resourceTypeId: string,
    values: [key: string, value: unknown][],
  ): Promise<string | null> {
    if (values.length === 0) return null;
    const candidates = values.map(
      ([key, value]) => Prisma.sql`(${key}, ${JSON.stringify({ [key]: value })}::jsonb)`,
    );
    const [taken] = await this.prisma.$queryRaw<{ key: string }[]>`
      SELECT candidate.key
      FROM (VALUES ${Prisma.join(candidates)}) AS candidate(key, value)
      WHERE EXISTS (
        SELECT 1 FROM products p
        WHERE p.resource_type_id = ${resourceTypeId}::uuid AND p.attributes @> candidate.value
      )
      LIMIT 1
    `;
    return taken?.key ?? null;
  }

  /** Non-draft products by name, each with its resources and add-ons in their order. */
  options(organizationId: string) {
    return this.prisma.product.findMany({
      where: { organizationId, status: { not: "draft" } },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        resources: { orderBy: { position: "asc" }, select: { resourceId: true } },
        addons: {
          orderBy: { position: "asc" },
          select: { addon: { select: { id: true, name: true, prices: true } } },
        },
      },
    });
  }

  /** Non-draft products by name, to add as invoice lines. */
  invoiceOptions(organizationId: string) {
    return this.prisma.product.findMany({
      where: { organizationId, status: { not: "draft" } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, prices: true, vatClass: true },
    });
  }

  /** How many of `providers` the organization has connected, on integrations (organization_id, provider). */
  countConnectedProviders(organizationId: string, providers: AccountingProvider[]) {
    return this.prisma.integration.count({
      where: { organizationId, provider: { in: providers } },
    });
  }

  categories(organizationId: string) {
    return this.prisma.productCategory.findMany({
      where: { organizationId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    });
  }

  async createCategory(organizationId: string, name: string) {
    try {
      return await this.prisma.productCategory.create({
        data: { organizationId, name },
        select: { id: true, name: true },
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException("category_name_taken");
      throw error;
    }
  }
}
