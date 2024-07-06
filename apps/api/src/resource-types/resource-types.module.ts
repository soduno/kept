import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { ResourceTypesController } from "./resource-types.controller.js";
import { ResourceTypesRepository } from "./resource-types.repository.js";
import { ResourceTypesService } from "./resource-types.service.js";

@Module({
  imports: [AuthModule],
  controllers: [ResourceTypesController],
  providers: [ResourceTypesService, ResourceTypesRepository],
  exports: [ResourceTypesRepository],
})
export class ResourceTypesModule {}
