import type { ResourceOption, ResourceQuery } from "@kept/contracts";
import type { Prisma, Resource } from "@kept/db";
import { Injectable, NotFoundException } from "@nestjs/common";
import type { z } from "zod";
import { isRecordNotFound } from "../common/prisma-errors.js";
import { PrismaService } from "../infra/prisma.service.js";

/** The query after parsing, with `limit` defaulted. */
export type ParsedResourceQuery = z.output<typeof ResourceQuery>;

interface ResourceColumns {
  name: string;
  attributes: Prisma.InputJsonObject;
  quantity: number;
  active: boolean;
}

@Injectable()
export class ResourcesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** One page of a type's resources on (organization_id, resource_type_id, id DESC). */
  list(organizationId: string, query: ParsedResourceQuery): Promise<Resource[]> {
    const where: Prisma.ResourceWhereInput = {
      organizationId,
      resourceTypeId: query.resourceTypeId,
    };
    if (query.cursor) where.id = { lt: query.cursor };
    if (query.search) where.name = { contains: query.search, mode: "insensitive" };
    return this.prisma.resource.findMany({
      where,
      orderBy: { id: "desc" },
      take: query.limit + 1,
    });
  }

  /** Every active resource, oldest first, which is the order the timeline shows them in. */
  options(organizationId: string): Promise<ResourceOption[]> {
    return this.prisma.resource.findMany({
      where: { organizationId, active: true },
      orderBy: { id: "asc" },
      select: { id: true, resourceTypeId: true, name: true },
    });
  }

  find(organizationId: string, id: string): Promise<Resource | null> {
    return this.prisma.resource.findUnique({ where: { id, organizationId } });
  }

  /** Creates the resource and bumps its type's counter in one transaction. */
  create(
    organizationId: string,
    resourceTypeId: string,
    columns: ResourceColumns,
  ): Promise<Resource> {
    return this.prisma.$transaction(async (tx) => {
      await tx.resourceType.update({
        where: { id: resourceTypeId },
        data: { resourceCount: { increment: 1 } },
      });
      return tx.resource.create({ data: { organizationId, resourceTypeId, ...columns } });
    });
  }

  async update(organizationId: string, id: string, columns: ResourceColumns): Promise<Resource> {
    try {
      return await this.prisma.resource.update({ where: { id, organizationId }, data: columns });
    } catch (error) {
      if (isRecordNotFound(error)) throw new NotFoundException("resource_not_found");
      throw error;
    }
  }
}
