import {
  CreateProductBody,
  type InvoiceProductOption,
  type ProductDto,
  type ProductOption,
} from "@kept/contracts";
import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { ProductsService } from "./products.service.js";

@Controller("products")
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get("options")
  options(@OrganizationId() organizationId: string): Promise<ProductOption[]> {
    return this.productsService.options(organizationId);
  }

  @Get("invoice-options")
  invoiceOptions(@OrganizationId() organizationId: string): Promise<InvoiceProductOption[]> {
    return this.productsService.invoiceOptions(organizationId);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(CreateProductBody)) body: CreateProductBody,
  ): Promise<ProductDto> {
    return this.productsService.create(organizationId, body);
  }
}
