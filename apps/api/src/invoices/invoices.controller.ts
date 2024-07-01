import {
  type InvoiceBookingDto,
  InvoiceBookingsQuery,
  type InvoiceDto,
  type InvoiceListItemDto,
  type InvoiceNumberDto,
  InvoiceQuery,
  type InvoicesSummaryDto,
  type Page,
  SaveInvoiceBody,
  SendInvoiceBody,
} from "@kept/contracts";
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import type { ParsedInvoiceQuery } from "./invoices.repository.js";
import { InvoicesService } from "./invoices.service.js";

@Controller("invoices")
@UseGuards(JwtAuthGuard)
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  list(
    @OrganizationId() organizationId: string,
    @Query(new ZodValidationPipe(InvoiceQuery)) query: ParsedInvoiceQuery,
  ): Promise<Page<InvoiceListItemDto>> {
    return this.invoicesService.list(organizationId, query);
  }

  @Get("summary")
  summary(@OrganizationId() organizationId: string): Promise<InvoicesSummaryDto> {
    return this.invoicesService.summary(organizationId);
  }

  @Get("next-number")
  nextNumber(@OrganizationId() organizationId: string): Promise<InvoiceNumberDto> {
    return this.invoicesService.nextNumber(organizationId);
  }

  @Get("ready-bookings")
  readyBookings(
    @OrganizationId() organizationId: string,
    @Query(new ZodValidationPipe(InvoiceBookingsQuery)) query: InvoiceBookingsQuery,
  ): Promise<InvoiceBookingDto[]> {
    return this.invoicesService.readyBookings(organizationId, query);
  }

  @Get(":id")
  get(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<InvoiceDto> {
    return this.invoicesService.get(organizationId, id);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(SaveInvoiceBody)) body: SaveInvoiceBody,
  ): Promise<InvoiceDto> {
    return this.invoicesService.create(organizationId, body);
  }

  @Post(":id/send")
  @HttpCode(200)
  send(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(SendInvoiceBody)) body: SendInvoiceBody,
  ): Promise<InvoiceDto> {
    return this.invoicesService.send(organizationId, id, body);
  }
}
