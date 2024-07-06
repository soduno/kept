import {
  CreateResourceTypeBody,
  type ResourceTypeDto,
  UpdateResourceTypeBody,
} from "@kept/contracts";
import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Put, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { ResourceTypesService } from "./resource-types.service.js";

@Controller("resource-types")
@UseGuards(JwtAuthGuard)
export class ResourceTypesController {
  constructor(private readonly resourceTypesService: ResourceTypesService) {}

  @Get()
  list(@OrganizationId() organizationId: string): Promise<ResourceTypeDto[]> {
    return this.resourceTypesService.list(organizationId);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(CreateResourceTypeBody)) body: CreateResourceTypeBody,
  ): Promise<ResourceTypeDto> {
    return this.resourceTypesService.create(organizationId, body);
  }

  @Put(":id")
  update(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateResourceTypeBody)) body: UpdateResourceTypeBody,
  ): Promise<ResourceTypeDto> {
    return this.resourceTypesService.update(organizationId, id, body);
  }
}
