import {
  type BookingDetailDto,
  type BookingDto,
  type BookingPeriod,
  BookingPeriodQuery,
  type BookingQuote,
  BookingQuoteBody,
  type BookingToday,
  CreateBookingBody,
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
import { BookingsService } from "./bookings.service.js";

@Controller("bookings")
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get("period")
  period(
    @OrganizationId() organizationId: string,
    @Query(new ZodValidationPipe(BookingPeriodQuery)) query: BookingPeriodQuery,
  ): Promise<BookingPeriod> {
    return this.bookingsService.period(organizationId, query);
  }

  @Get("today")
  today(@OrganizationId() organizationId: string): Promise<BookingToday> {
    return this.bookingsService.today(organizationId);
  }

  @Get(":id")
  detail(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<BookingDetailDto> {
    return this.bookingsService.detail(organizationId, id);
  }

  @Post("quote")
  @HttpCode(200)
  quote(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(BookingQuoteBody)) body: BookingQuoteBody,
  ): Promise<BookingQuote> {
    return this.bookingsService.quote(organizationId, body);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(CreateBookingBody)) body: CreateBookingBody,
  ): Promise<BookingDto> {
    return this.bookingsService.create(organizationId, body);
  }

  @Post(":id/cancel")
  @HttpCode(204)
  cancel(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.bookingsService.cancel(organizationId, id);
  }

  @Post(":id/return")
  @HttpCode(204)
  markReturned(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.bookingsService.markReturned(organizationId, id);
  }
}
