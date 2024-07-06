import type { CreateResourceTypeBody, UpdateResourceTypeBody } from "@kept/contracts";
import type { ResourceType } from "@kept/db";
import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { isRecordNotFound, isUniqueViolation } from "../common/prisma-errors.js";
import { PrismaService } from "../infra/prisma.service.js";

function toColumns(body: UpdateResourceTypeBody) {
  return {
    name: body.name,
    rentalMode: body.rentalMode,
    unitMode: body.unitMode,
    attributes: body.attributes,
    priceUnits: body.priceUnits,
    defaultDurationMinutes: body.rules.defaultDurationMinutes,
    minRentalDays: body.rules.minRentalDays,
    deposit: body.rules.deposit,
    turnaroundMinutes: body.rules.turnaroundMinutes,
  };
}

@Injectable()
export class ResourceTypesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** An organization has a handful of types, so the list is not paged. */
  list(organizationId: string): Promise<ResourceType[]> {
    return this.prisma.resourceType.findMany({
      where: { organizationId },
      orderBy: { id: "asc" },
    });
  }

  find(organizationId: string, id: string): Promise<ResourceType | null> {
    return this.prisma.resourceType.findUnique({ where: { id, organizationId } });
  }

  async create(organizationId: string, body: CreateResourceTypeBody): Promise<ResourceType> {
    try {
      return await this.prisma.resourceType.create({
        data: { organizationId, ...toColumns(body) },
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException("resource_type_name_taken");
      throw error;
    }
  }

  async update(
    organizationId: string,
    id: string,
    body: UpdateResourceTypeBody,
  ): Promise<ResourceType> {
    try {
      return await this.prisma.resourceType.update({
        where: { id, organizationId },
        data: toColumns(body),
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException("resource_type_name_taken");
      if (isRecordNotFound(error)) throw new NotFoundException("resource_type_not_found");
      throw error;
    }
  }
}
