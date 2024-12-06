import { createHash, randomBytes } from "node:crypto";
import {
  type ActivateAccountBody,
  type ChangePasswordBody,
  LOCALES,
  type Locale,
  type LoginBody,
  type MeDto,
  type RegisterBody,
  type RequestPasswordResetBody,
  type ResendActivationBody,
  type ResetPasswordBody,
  type SessionDto,
  type SessionInfoDto,
  type UpdateProfileBody,
} from "@kept/contracts";
import { uuidv7 } from "@kept/db";
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { env } from "../config/env.js";
import { MailService } from "../mail/mail.service.js";
import { AccessTokenService } from "./access-token.service.js";
import {
  ACTIVATE_PATH,
  ACTIVATION_TTL_SECONDS,
  PASSWORD_RESET_TTL_SECONDS,
  REFRESH_TTL_SECONDS,
  REMEMBERED_REFRESH_TTL_SECONDS,
  RESET_PASSWORD_PATH,
  TOKEN_BYTES,
} from "./auth.constants.js";
import { AuthRepository, type UserWithMembership } from "./auth.repository.js";
import { DemoService } from "./demo.service.js";
import { deviceLabel } from "./device-label.js";
import { PasswordHasher } from "./password-hasher.js";

/** A session as the controller needs it: the body, plus the refresh token for the cookie. */
export interface IssuedSession {
  session: SessionDto;
  refreshToken: string;
  remember: boolean;
}

interface SessionContext {
  family: string;
  remember: boolean;
  userAgent: string | null;
}

function newToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

/** Refresh and reset tokens are stored as their SHA-256, so a database leak can't be replayed. */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function secondsFromNow(seconds: number): Date {
  return new Date(Date.now() + seconds * 1000);
}

function toLocale(value: string): Locale {
  return LOCALES.find((locale) => locale === value) ?? "da";
}

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly accessTokens: AccessTokenService,
    private readonly mail: MailService,
    private readonly demo: DemoService,
  ) {}

  async register(body: RegisterBody): Promise<void> {
    const user = await this.authRepository.createAccount({
      email: body.email,
      passwordHash: await this.passwordHasher.hash(body.password),
      firstName: body.firstName,
      lastName: body.lastName,
      organizationName: body.organizationName,
      cvr: body.cvr || null,
      resourceTypeNames: body.resourceTypeNames,
    });
    await this.sendActivationLink(user.id, user.email);
  }

  async activate(body: ActivateAccountBody, userAgent: string | null): Promise<IssuedSession> {
    const user = await this.authRepository.activate(hashToken(body.token));
    if (!user) throw new BadRequestException("invalid_activation_token");
    return this.startSession(user, { family: uuidv7(), remember: false, userAgent });
  }

  /** Always succeeds, so the answer never tells whether the address has an account. */
  async resendActivation(body: ResendActivationBody): Promise<void> {
    const user = await this.authRepository.findUserByEmail(body.email);
    if (!user || user.activatedAt) return;
    await this.sendActivationLink(user.id, user.email);
  }

  async login(body: LoginBody, userAgent: string | null): Promise<IssuedSession> {
    const user = await this.authRepository.findUserByEmail(body.email);
    if (!user) {
      await this.passwordHasher.verifyDecoy(body.password);
      throw new UnauthorizedException("invalid_credentials");
    }
    if (!(await this.passwordHasher.verify(body.password, user.passwordHash))) {
      throw new UnauthorizedException("invalid_credentials");
    }
    if (!user.activatedAt) throw new ForbiddenException("account_not_activated");
    return this.startSession(user, { family: uuidv7(), remember: body.remember, userAgent });
  }

  /** Signs a visitor in to a fresh copy of the demo account. */
  async startDemo(userAgent: string | null): Promise<IssuedSession> {
    const user = await this.demo.createAccount();
    return this.startSession(user, { family: uuidv7(), remember: false, userAgent });
  }

  /**
   * Swaps a refresh token for a new one in the same family. A token that was already used
   * means it was stolen or replayed, so the whole family (the device's session) is ended.
   */
  async refresh(refreshToken: string | null, userAgent: string | null): Promise<IssuedSession> {
    const stored = refreshToken
      ? await this.authRepository.findRefreshToken(hashToken(refreshToken))
      : null;
    if (!stored) throw new UnauthorizedException("invalid_refresh_token");

    if (stored.revokedAt) {
      await this.authRepository.revokeFamily(stored.family);
      throw new UnauthorizedException("invalid_refresh_token");
    }
    if (stored.expiresAt <= new Date()) {
      throw new UnauthorizedException("invalid_refresh_token");
    }

    const user = await this.authRepository.findUserById(stored.userId);
    if (!user) throw new UnauthorizedException("invalid_refresh_token");

    const context = { family: stored.family, remember: stored.remember, userAgent };
    const next = this.refreshTokenFor(user.id, context);
    const rotated = await this.authRepository.rotateRefreshToken(stored.id, next.row);
    if (!rotated) {
      await this.authRepository.revokeFamily(stored.family);
      throw new UnauthorizedException("invalid_refresh_token");
    }
    return this.sessionFor(user, next.token, stored.remember);
  }

  async logout(refreshToken: string | null): Promise<void> {
    if (!refreshToken) return;
    const stored = await this.authRepository.findRefreshToken(hashToken(refreshToken));
    if (stored) await this.authRepository.revokeFamily(stored.family);
  }

  async me(userId: string): Promise<MeDto> {
    const user = await this.authRepository.findUserById(userId);
    if (!user) throw new UnauthorizedException("invalid_access_token");
    return this.toMe(user);
  }

  async updateProfile(userId: string, body: UpdateProfileBody): Promise<MeDto> {
    const { phone, ...profile } = body;
    const user = await this.authRepository.updateUser(userId, {
      ...profile,
      ...(phone !== undefined && { phone: phone || null }),
    });
    return this.toMe(user);
  }

  /** Always succeeds, so the answer never tells whether the address has an account. */
  async requestPasswordReset(body: RequestPasswordResetBody): Promise<void> {
    const user = await this.authRepository.findUserByEmail(body.email);
    if (!user) return;

    const token = newToken();
    await this.authRepository.createPasswordResetToken(
      user.id,
      hashToken(token),
      secondsFromNow(PASSWORD_RESET_TTL_SECONDS),
    );

    const link = new URL(RESET_PASSWORD_PATH, env.APP_URL);
    link.searchParams.set("token", token);
    link.searchParams.set("email", user.email);
    setImmediate(() => void this.mail.sendPasswordReset(user.email, link.toString()));
  }

  async resetPassword(body: ResetPasswordBody): Promise<void> {
    const passwordHash = await this.passwordHasher.hash(body.password);
    const reset = await this.authRepository.resetPassword(hashToken(body.token), passwordHash);
    if (!reset) throw new BadRequestException("invalid_reset_token");
  }

  async changePassword(
    userId: string,
    body: ChangePasswordBody,
    refreshToken: string | null,
  ): Promise<void> {
    const user = await this.authRepository.findUserById(userId);
    if (!user) throw new UnauthorizedException("invalid_access_token");
    if (!(await this.passwordHasher.verify(body.currentPassword, user.passwordHash))) {
      throw new BadRequestException("wrong_password");
    }
    await this.authRepository.changePassword(
      userId,
      await this.passwordHasher.hash(body.newPassword),
      await this.familyOf(refreshToken),
    );
  }

  async sessions(userId: string, refreshToken: string | null): Promise<SessionInfoDto[]> {
    const currentFamily = await this.familyOf(refreshToken);
    const sessions = await this.authRepository.activeSessions(userId);
    return sessions.map((session) => ({
      id: session.family,
      device: deviceLabel(session.userAgent),
      lastActiveAt: session.createdAt.toISOString(),
      current: session.family === currentFamily,
    }));
  }

  async endSession(userId: string, family: string): Promise<void> {
    const ended = await this.authRepository.revokeUserFamily(userId, family);
    if (!ended) throw new NotFoundException("session_not_found");
  }

  private async sendActivationLink(userId: string, email: string): Promise<void> {
    const token = newToken();
    await this.authRepository.createActivationToken(
      userId,
      hashToken(token),
      secondsFromNow(ACTIVATION_TTL_SECONDS),
    );

    const link = new URL(ACTIVATE_PATH, env.APP_URL);
    link.searchParams.set("token", token);
    link.searchParams.set("email", email);
    setImmediate(() => void this.mail.sendActivation(email, link.toString()));
  }

  /** The session this browser is in, from its refresh cookie. */
  private async familyOf(refreshToken: string | null): Promise<string | null> {
    if (!refreshToken) return null;
    const stored = await this.authRepository.findRefreshToken(hashToken(refreshToken));
    return stored?.family ?? null;
  }

  private async startSession(
    user: UserWithMembership,
    context: SessionContext,
  ): Promise<IssuedSession> {
    const refresh = this.refreshTokenFor(user.id, context);
    await this.authRepository.createRefreshToken(refresh.row);
    return this.sessionFor(user, refresh.token, context.remember);
  }

  private refreshTokenFor(userId: string, context: SessionContext) {
    const token = newToken();
    const ttl = context.remember ? REMEMBERED_REFRESH_TTL_SECONDS : REFRESH_TTL_SECONDS;
    return {
      token,
      row: {
        userId,
        tokenHash: hashToken(token),
        family: context.family,
        userAgent: context.userAgent,
        remember: context.remember,
        expiresAt: secondsFromNow(ttl),
      },
    };
  }

  private sessionFor(
    user: UserWithMembership,
    refreshToken: string,
    remember: boolean,
  ): IssuedSession {
    const me = this.toMe(user);
    return {
      session: { accessToken: this.accessTokens.issue(user.id, me.organization.id), user: me },
      refreshToken,
      remember,
    };
  }

  private toMe(user: UserWithMembership): MeDto {
    const [membership] = user.memberships;
    if (!membership) throw new UnauthorizedException("no_organization");

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      locale: toLocale(user.locale),
      timeZone: user.timeZone,
      weekStartsOn: user.weekStartsOn,
      role: membership.role,
      organization: membership.organization,
    };
  }
}
