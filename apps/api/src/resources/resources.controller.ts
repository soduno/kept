import {
  CreateResourceBody,
  type Page,
  type ResourceDto,
  type ResourceOption,
  ResourceQuery,
  UpdateResourceBody,
} from "@kept/contracts";
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import type { ParsedResourceQuery } from "./resources.repository.js";
import { ResourcesService } from "./resources.service.js";

@Controller("resources")
@UseGuards(JwtAuthGuard)
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get()
  list(
    @OrganizationId() organizationId: string,
    @Query(new ZodValidationPipe(ResourceQuery)) query: ParsedResourceQuery,
  ): Promise<Page<ResourceDto>> {
    return this.resourcesService.list(organizationId, query);
  }

  @Get("options")
  options(@OrganizationId() organizationId: string): Promise<ResourceOption[]> {
    return this.resourcesService.options(organizationId);
  }

  @Get(":id")
  get(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<ResourceDto> {
    return this.resourcesService.get(organizationId, id);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(CreateResourceBody)) body: CreateResourceBody,
  ): Promise<ResourceDto> {
    return this.resourcesService.create(organizationId, body);
  }

  @Put(":id")
  update(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateResourceBody)) body: UpdateResourceBody,
  ): Promise<ResourceDto> {
    return this.resourcesService.update(organizationId, id, body);
  }
}
