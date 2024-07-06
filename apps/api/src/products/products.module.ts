import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { IntegrationsModule } from "../integrations/integrations.module.js";
import { ResourceTypesModule } from "../resource-types/resource-types.module.js";
import { ProductCategoriesController } from "./product-categories.controller.js";
import { ProductsController } from "./products.controller.js";
import { ProductsRepository } from "./products.repository.js";
import { ProductsService } from "./products.service.js";

@Module({
  imports: [AuthModule, IntegrationsModule, ResourceTypesModule],
  controllers: [ProductsController, ProductCategoriesController],
  providers: [ProductsService, ProductsRepository],
})
export class ProductsModule {}
