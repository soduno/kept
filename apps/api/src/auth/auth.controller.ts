import {
  ActivateAccountBody,
  ChangePasswordBody,
  LoginBody,
  type MeDto,
  RegisterBody,
  RequestPasswordResetBody,
  ResendActivationBody,
  ResetPasswordBody,
  type SessionDto,
  type SessionInfoDto,
  UpdateProfileBody,
} from "@kept/contracts";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { FastifyReply, FastifyRequest } from "fastify";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { RateLimit } from "../infra/rate-limit.decorator.js";
import { RateLimitGuard } from "../infra/rate-limit.guard.js";
import {
  CHANGE_PASSWORD_RATE_LIMIT,
  DEMO_RATE_LIMIT,
  LOGIN_RATE_LIMIT,
  PASSWORD_RESET_RATE_LIMIT,
  REGISTER_RATE_LIMIT,
  RESEND_ACTIVATION_RATE_LIMIT,
} from "./auth.constants.js";
import { AuthService } from "./auth.service.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import { RefreshCookie } from "./refresh-cookie.js";
import { UserId } from "./user-id.decorator.js";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly refreshCookie: RefreshCookie,
  ) {}

  @Post("register")
  @HttpCode(204)
  @UseGuards(RateLimitGuard)
  @RateLimit(REGISTER_RATE_LIMIT)
  register(@Body(new ZodValidationPipe(RegisterBody)) body: RegisterBody): Promise<void> {
    return this.authService.register(body);
  }

  @Post("activate")
  @HttpCode(200)
  async activate(
    @Body(new ZodValidationPipe(ActivateAccountBody)) body: ActivateAccountBody,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<SessionDto> {
    const issued = await this.authService.activate(body, request.headers["user-agent"] ?? null);
    this.refreshCookie.write(reply, issued.refreshToken, issued.remember);
    return issued.session;
  }

  @Post("activation/resend")
  @HttpCode(204)
  @UseGuards(RateLimitGuard)
  @RateLimit(RESEND_ACTIVATION_RATE_LIMIT)
  resendActivation(
    @Body(new ZodValidationPipe(ResendActivationBody)) body: ResendActivationBody,
  ): Promise<void> {
    return this.authService.resendActivation(body);
  }

  @Post("login")
  @HttpCode(200)
  @UseGuards(RateLimitGuard)
  @RateLimit(LOGIN_RATE_LIMIT)
  async login(
    @Body(new ZodValidationPipe(LoginBody)) body: LoginBody,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<SessionDto> {
    const issued = await this.authService.login(body, request.headers["user-agent"] ?? null);
    this.refreshCookie.write(reply, issued.refreshToken, issued.remember);
    return issued.session;
  }

  @Post("demo")
  @HttpCode(200)
  @UseGuards(RateLimitGuard)
  @RateLimit(DEMO_RATE_LIMIT)
  async startDemo(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<SessionDto> {
    const issued = await this.authService.startDemo(request.headers["user-agent"] ?? null);
    this.refreshCookie.write(reply, issued.refreshToken, issued.remember);
    return issued.session;
  }

  @Post("refresh")
  @HttpCode(200)
  async refresh(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<SessionDto> {
    const issued = await this.authService.refresh(
      this.refreshCookie.read(request),
      request.headers["user-agent"] ?? null,
    );
    this.refreshCookie.write(reply, issued.refreshToken, issued.remember);
    return issued.session;
  }

  @Post("logout")
  @HttpCode(204)
  async logout(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<void> {
    await this.authService.logout(this.refreshCookie.read(request));
    this.refreshCookie.clear(reply);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@UserId() userId: string): Promise<MeDto> {
    return this.authService.me(userId);
  }

  @Patch("me")
  @UseGuards(JwtAuthGuard)
  updateProfile(
    @UserId() userId: string,
    @Body(new ZodValidationPipe(UpdateProfileBody)) body: UpdateProfileBody,
  ): Promise<MeDto> {
    return this.authService.updateProfile(userId, body);
  }

  @Put("password")
  @HttpCode(204)
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimit(CHANGE_PASSWORD_RATE_LIMIT)
  changePassword(
    @UserId() userId: string,
    @Body(new ZodValidationPipe(ChangePasswordBody)) body: ChangePasswordBody,
    @Req() request: FastifyRequest,
  ): Promise<void> {
    return this.authService.changePassword(userId, body, this.refreshCookie.read(request));
  }

  @Get("sessions")
  @UseGuards(JwtAuthGuard)
  sessions(@UserId() userId: string, @Req() request: FastifyRequest): Promise<SessionInfoDto[]> {
    return this.authService.sessions(userId, this.refreshCookie.read(request));
  }

  @Delete("sessions/:id")
  @HttpCode(204)
  @UseGuards(JwtAuthGuard)
  endSession(@UserId() userId: string, @Param("id", ParseUUIDPipe) family: string): Promise<void> {
    return this.authService.endSession(userId, family);
  }

  @Post("password-reset")
  @HttpCode(204)
  @UseGuards(RateLimitGuard)
  @RateLimit(PASSWORD_RESET_RATE_LIMIT)
  requestPasswordReset(
    @Body(new ZodValidationPipe(RequestPasswordResetBody)) body: RequestPasswordResetBody,
  ): Promise<void> {
    return this.authService.requestPasswordReset(body);
  }

  @Post("password-reset/confirm")
  @HttpCode(204)
  resetPassword(
    @Body(new ZodValidationPipe(ResetPasswordBody)) body: ResetPasswordBody,
  ): Promise<void> {
    return this.authService.resetPassword(body);
  }
}
