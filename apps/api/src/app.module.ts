import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module.js";
import { BookingsModule } from "./bookings/bookings.module.js";
import { CustomersModule } from "./customers/customers.module.js";
import { HealthModule } from "./health/health.module.js";
import { InfraModule } from "./infra/infra.module.js";
import { IntegrationsModule } from "./integrations/integrations.module.js";
import { InvoicesModule } from "./invoices/invoices.module.js";
import { NavigationModule } from "./navigation/navigation.module.js";
import { OrganizationModule } from "./organization/organization.module.js";
import { ProductsModule } from "./products/products.module.js";
import { ResourceTypesModule } from "./resource-types/resource-types.module.js";
import { ResourcesModule } from "./resources/resources.module.js";

@Module({
  imports: [
    InfraModule,
    HealthModule,
    AuthModule,
    OrganizationModule,
    ResourceTypesModule,
    ResourcesModule,
    CustomersModule,
    ProductsModule,
    BookingsModule,
    InvoicesModule,
    IntegrationsModule,
    NavigationModule,
  ],
})
export class AppModule {}
