import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { AccountingAdapters } from "./accounting-adapters.js";
import { ConnectState } from "./connect-state.js";
import { CredentialCipher } from "./credential-cipher.js";
import { DineroAdapter } from "./dinero-adapter.js";
import { IntegrationsController } from "./integrations.controller.js";
import { IntegrationsRepository } from "./integrations.repository.js";
import { IntegrationsService } from "./integrations.service.js";

@Module({
  imports: [AuthModule],
  controllers: [IntegrationsController],
  providers: [
    IntegrationsService,
    IntegrationsRepository,
    AccountingAdapters,
    DineroAdapter,
    CredentialCipher,
    ConnectState,
  ],
  exports: [IntegrationsService],
})
export class IntegrationsModule {}
