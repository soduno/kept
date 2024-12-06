import { Module } from "@nestjs/common";
import { MailModule } from "../mail/mail.module.js";
import { AccessTokenService } from "./access-token.service.js";
import { AdminGuard } from "./admin.guard.js";
import { AuthController } from "./auth.controller.js";
import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";
import { DemoRepository } from "./demo.repository.js";
import { DemoService } from "./demo.service.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import { PasswordHasher } from "./password-hasher.js";
import { RefreshCookie } from "./refresh-cookie.js";

@Module({
  imports: [MailModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthRepository,
    DemoService,
    DemoRepository,
    AccessTokenService,
    PasswordHasher,
    RefreshCookie,
    JwtAuthGuard,
    AdminGuard,
  ],
  exports: [AccessTokenService, JwtAuthGuard, AdminGuard, AuthRepository],
})
export class AuthModule {}
