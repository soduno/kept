import {
  type Availability,
  AvailabilityQuery,
  type BookingDay,
  BookingDayQuery,
  type BookingDto,
  type BookingQuote,
  BookingQuoteBody,
  CreateBookingBody,
} from "@kept/contracts";
import { Body, Controller, Get, HttpCode, Post, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { BookingsService } from "./bookings.service.js";

@Controller("bookings")
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get("day")
  day(
    @OrganizationId() organizationId: string,
    @Query(new ZodValidationPipe(BookingDayQuery)) query: BookingDayQuery,
  ): Promise<BookingDay> {
    return this.bookingsService.day(organizationId, query);
  }

  @Get("availability")
  availability(
    @OrganizationId() organizationId: string,
    @Query(new ZodValidationPipe(AvailabilityQuery)) query: AvailabilityQuery,
  ): Promise<Availability> {
    return this.bookingsService.availability(organizationId, query);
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
}
