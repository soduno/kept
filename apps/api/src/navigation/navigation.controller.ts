import type { NavigationDto } from "@kept/contracts";
import { Controller, Get, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { NavigationService } from "./navigation.service.js";

@Controller("navigation")
@UseGuards(JwtAuthGuard)
export class NavigationController {
  constructor(private readonly navigationService: NavigationService) {}

  @Get()
  get(@OrganizationId() organizationId: string): Promise<NavigationDto> {
    return this.navigationService.get(organizationId);
  }
}
