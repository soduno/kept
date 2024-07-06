import { CreateProductCategoryBody, type ProductCategory } from "@kept/contracts";
import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { OrganizationId } from "../auth/organization-id.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { ProductsService } from "./products.service.js";

@Controller("product-categories")
@UseGuards(JwtAuthGuard)
export class ProductCategoriesController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  list(@OrganizationId() organizationId: string): Promise<ProductCategory[]> {
    return this.productsService.categories(organizationId);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @Body(new ZodValidationPipe(CreateProductCategoryBody)) body: CreateProductCategoryBody,
  ): Promise<ProductCategory> {
    return this.productsService.createCategory(organizationId, body);
  }
}
