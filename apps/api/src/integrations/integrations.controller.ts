import {
  ConnectDineroBody,
  IntegrationCallbackQuery,
  type IntegrationConnectDto,
  type IntegrationDetailDto,
  type IntegrationDto,
  type IntegrationProvider,
  IntegrationProviderParam,
  type IntegrationSyncEntryDto,
  UpdateIntegrationSettingsBody,
} from "@kept/contracts";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { FastifyReply } from "fastify";
import { AdminGuard } from "../auth/admin.guard.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { IntegrationsService } from "./integrations.service.js";

const providerPipe = new ZodValidationPipe(IntegrationProviderParam);

@Controller("integrations")
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  list(@OrganizationId() organizationId: string): Promise<IntegrationDto[]> {
    return this.integrationsService.list(organizationId);
  }

  @Get("sync-log")
  @UseGuards(JwtAuthGuard)
  syncLog(@OrganizationId() organizationId: string): Promise<IntegrationSyncEntryDto[]> {
    return this.integrationsService.syncLog(organizationId);
  }

  @Get(":provider")
  @UseGuards(JwtAuthGuard)
  detail(
    @OrganizationId() organizationId: string,
    @Param("provider", providerPipe) provider: IntegrationProvider,
  ): Promise<IntegrationDetailDto> {
    return this.integrationsService.detail(organizationId, provider);
  }

  @Put("dinero/keys")
  @UseGuards(JwtAuthGuard, AdminGuard)
  connectDinero(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(ConnectDineroBody)) body: ConnectDineroBody,
  ): Promise<IntegrationDetailDto> {
    return this.integrationsService.connectDinero(organizationId, body);
  }

  @Post(":provider/connect")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard, AdminGuard)
  connect(
    @OrganizationId() organizationId: string,
    @Param("provider", providerPipe) provider: IntegrationProvider,
  ): IntegrationConnectDto {
    return this.integrationsService.connect(organizationId, provider);
  }

  /** The provider sends the browser here; the signed `state` stands in for the access token. */
  @Get(":provider/callback")
  async callback(
    @Param("provider", providerPipe) provider: IntegrationProvider,
    @Query(new ZodValidationPipe(IntegrationCallbackQuery)) query: IntegrationCallbackQuery,
    @Res() reply: FastifyReply,
  ): Promise<void> {
    reply.redirect(await this.integrationsService.finishConnect(provider, query), 302);
  }

  @Post(":provider/sync")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard, AdminGuard)
  sync(
    @OrganizationId() organizationId: string,
    @Param("provider", providerPipe) provider: IntegrationProvider,
  ): Promise<IntegrationDetailDto> {
    return this.integrationsService.sync(organizationId, provider);
  }

  @Put(":provider/settings")
  @UseGuards(JwtAuthGuard, AdminGuard)
  updateSettings(
    @OrganizationId() organizationId: string,
    @Param("provider", providerPipe) provider: IntegrationProvider,
    @Body(new ZodValidationPipe(UpdateIntegrationSettingsBody)) body: UpdateIntegrationSettingsBody,
  ): Promise<IntegrationDetailDto> {
    return this.integrationsService.updateSettings(organizationId, provider, body);
  }

  @Delete(":provider")
  @HttpCode(204)
  @UseGuards(JwtAuthGuard, AdminGuard)
  disconnect(
    @OrganizationId() organizationId: string,
    @Param("provider", providerPipe) provider: IntegrationProvider,
  ): Promise<void> {
    return this.integrationsService.disconnect(organizationId, provider);
  }
}
