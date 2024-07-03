import { type MemberDto, type OrganizationDto, UpdateOrganizationBody } from "@kept/contracts";
import { Body, Controller, Get, Put, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../auth/admin.guard.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { UserId } from "../auth/user-id.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { OrganizationService } from "./organization.service.js";

@Controller("organization")
@UseGuards(JwtAuthGuard)
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get()
  get(@OrganizationId() organizationId: string): Promise<OrganizationDto> {
    return this.organizationService.get(organizationId);
  }

  @Put()
  @UseGuards(AdminGuard)
  update(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(UpdateOrganizationBody)) body: UpdateOrganizationBody,
  ): Promise<OrganizationDto> {
    return this.organizationService.update(organizationId, body);
  }

  @Get("members")
  members(
    @OrganizationId() organizationId: string,
    @UserId() userId: string,
  ): Promise<MemberDto[]> {
    return this.organizationService.members(organizationId, userId);
  }
}
