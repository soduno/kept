import {
  AttributeDefinitionSchema,
  type CreateResourceBody,
  type Page,
  type ResourceDto,
  type ResourceOption,
  type UpdateResourceBody,
} from "@kept/contracts";
import type { Resource } from "@kept/db";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { toPage } from "../common/to-page.js";
import { parseAttributeValues } from "../resource-types/parse-attribute-values.js";
import { ResourceTypesRepository } from "../resource-types/resource-types.repository.js";
import { type ParsedResourceQuery, ResourcesRepository } from "./resources.repository.js";

const StoredAttributes = AttributeDefinitionSchema.array();

function toDto(resource: Resource): ResourceDto {
  return {
    id: resource.id,
    resourceTypeId: resource.resourceTypeId,
    name: resource.name,
    attributes: attributeValues(resource.attributes),
    quantity: resource.quantity,
    active: resource.active,
  };
}

/** Stored values were validated on write; this only narrows the JSON column's type. */
function attributeValues(stored: unknown): ResourceDto["attributes"] {
  return typeof stored === "object" && stored !== null && !Array.isArray(stored)
    ? Object.fromEntries(Object.entries(stored))
    : {};
}

@Injectable()
export class ResourcesService {
  constructor(
    private readonly resourcesRepository: ResourcesRepository,
    private readonly resourceTypesRepository: ResourceTypesRepository,
  ) {}

  async list(organizationId: string, query: ParsedResourceQuery): Promise<Page<ResourceDto>> {
    const rows = await this.resourcesRepository.list(organizationId, query);
    return toPage(rows, query.limit, toDto);
  }

  options(organizationId: string): Promise<ResourceOption[]> {
    return this.resourcesRepository.options(organizationId);
  }

  async get(organizationId: string, id: string): Promise<ResourceDto> {
    const resource = await this.resourcesRepository.find(organizationId, id);
    if (!resource) throw new NotFoundException("resource_not_found");
    return toDto(resource);
  }

  async create(organizationId: string, body: CreateResourceBody): Promise<ResourceDto> {
    const attributes = await this.validAttributes(organizationId, body.resourceTypeId, body);
    const resource = await this.resourcesRepository.create(organizationId, body.resourceTypeId, {
      name: body.name,
      attributes,
      quantity: body.quantity,
      active: body.active,
    });
    return toDto(resource);
  }

  async update(organizationId: string, id: string, body: UpdateResourceBody): Promise<ResourceDto> {
    const current = await this.resourcesRepository.find(organizationId, id);
    if (!current) throw new NotFoundException("resource_not_found");

    const attributes = await this.validAttributes(organizationId, current.resourceTypeId, body);
    const resource = await this.resourcesRepository.update(organizationId, id, {
      name: body.name,
      attributes,
      quantity: body.quantity,
      active: body.active,
    });
    return toDto(resource);
  }

  private async validAttributes(
    organizationId: string,
    resourceTypeId: string,
    body: UpdateResourceBody,
  ) {
    const type = await this.resourceTypesRepository.find(organizationId, resourceTypeId);
    if (!type) throw new BadRequestException("resource_type_not_found");
    return parseAttributeValues(StoredAttributes.parse(type.attributes), body.attributes);
  }
}
