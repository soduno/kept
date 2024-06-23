import {
  CreateCustomerBody,
  type CustomerDto,
  type CustomerListItemDto,
  type CustomerOption,
  CustomerQuery,
  type CustomersSummaryDto,
  type Page,
  UpdateCustomerBody,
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
import type { ParsedCustomerQuery } from "./customers.repository.js";
import { CustomersService } from "./customers.service.js";

@Controller("customers")
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  list(
    @OrganizationId() organizationId: string,
    @Query(new ZodValidationPipe(CustomerQuery)) query: ParsedCustomerQuery,
  ): Promise<Page<CustomerListItemDto>> {
    return this.customersService.list(organizationId, query);
  }

  @Get("summary")
  summary(@OrganizationId() organizationId: string): Promise<CustomersSummaryDto> {
    return this.customersService.summary(organizationId);
  }

  @Get("options")
  options(@OrganizationId() organizationId: string): Promise<CustomerOption[]> {
    return this.customersService.options(organizationId);
  }

  @Get(":id")
  get(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ): Promise<CustomerDto> {
    return this.customersService.get(organizationId, id);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(CreateCustomerBody)) body: CreateCustomerBody,
  ): Promise<CustomerDto> {
    return this.customersService.create(organizationId, body);
  }

  @Put(":id")
  update(
    @OrganizationId() organizationId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateCustomerBody)) body: UpdateCustomerBody,
  ): Promise<CustomerDto> {
    return this.customersService.update(organizationId, id, body);
  }
}
