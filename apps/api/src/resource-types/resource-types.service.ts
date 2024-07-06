import {
  AttributeDefinitionSchema,
  type CreateResourceTypeBody,
  PRICE_UNITS,
  type ResourceTypeDto,
  type UpdateResourceTypeBody,
} from "@kept/contracts";
import type { ResourceType } from "@kept/db";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ResourceTypesRepository } from "./resource-types.repository.js";

const StoredAttributes = AttributeDefinitionSchema.array();

@Injectable()
export class ResourceTypesService {
  constructor(private readonly resourceTypesRepository: ResourceTypesRepository) {}

  async list(organizationId: string): Promise<ResourceTypeDto[]> {
    const rows = await this.resourceTypesRepository.list(organizationId);
    return rows.map((row) => this.toDto(row));
  }

  async create(organizationId: string, body: CreateResourceTypeBody): Promise<ResourceTypeDto> {
    await this.checkRelations(organizationId, body);
    return this.toDto(await this.resourceTypesRepository.create(organizationId, body));
  }

  /** Saved attributes keep their kind: products already hold values in that shape. */
  async update(
    organizationId: string,
    id: string,
    body: UpdateResourceTypeBody,
  ): Promise<ResourceTypeDto> {
    const current = await this.resourceTypesRepository.find(organizationId, id);
    if (!current) throw new NotFoundException("resource_type_not_found");

    const savedKinds = new Map(
      StoredAttributes.parse(current.attributes).map((attribute) => [
        attribute.key,
        attribute.kind,
      ]),
    );
    const changed = body.attributes.some((attribute) => {
      const savedKind = savedKinds.get(attribute.key);
      return savedKind !== undefined && savedKind !== attribute.kind;
    });
    if (changed) throw new BadRequestException("attribute_kind_changed");

    await this.checkRelations(organizationId, body);
    return this.toDto(await this.resourceTypesRepository.update(organizationId, id, body));
  }

  /** A relation attribute must point at a type in the same organization. */
  private async checkRelations(organizationId: string, body: CreateResourceTypeBody) {
    const typeIds = new Set(body.attributes.flatMap((attribute) => attribute.relationTypeId ?? []));
    if (typeIds.size === 0) return;

    const types = await this.resourceTypesRepository.list(organizationId);
    const known = new Set(types.map((type) => type.id));
    if ([...typeIds].some((typeId) => !known.has(typeId))) {
      throw new BadRequestException("relation_type_not_found");
    }
  }

  private toDto(row: ResourceType): ResourceTypeDto {
    return {
      id: row.id,
      name: row.name,
      rentalMode: row.rentalMode,
      unitMode: row.unitMode,
      attributes: StoredAttributes.parse(row.attributes),
      priceUnits: PRICE_UNITS.filter((unit) => row.priceUnits.includes(unit)),
      rules: {
        defaultDurationMinutes: row.defaultDurationMinutes,
        minRentalDays: row.minRentalDays,
        deposit: row.deposit,
        turnaroundMinutes: row.turnaroundMinutes,
      },
      resourceCount: row.resourceCount,
    };
  }
}
