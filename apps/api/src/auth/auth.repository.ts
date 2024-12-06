import type { MemberRole } from "@kept/contracts";
import type { Prisma } from "@kept/db";
import { ConflictException, Injectable } from "@nestjs/common";
import { isUniqueViolation } from "../common/prisma-errors.js";
import { PrismaService } from "../infra/prisma.service.js";

export interface NewAccount {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  organizationName: string;
  cvr: string | null;
  resourceTypeNames: string[];
}

export interface NewRefreshToken {
  userId: string;
  tokenHash: string;
  family: string;
  userAgent: string | null;
  remember: boolean;
  expiresAt: Date;
}

export const ME_INCLUDE = {
  memberships: {
    orderBy: { createdAt: "asc" },
    take: 1,
    include: { organization: { select: { id: true, name: true } } },
  },
} satisfies Prisma.UserInclude;

export type UserWithMembership = Prisma.UserGetPayload<{ include: typeof ME_INCLUDE }>;

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** The user, their organization, admin membership and starter resource types, in one transaction. */
  async createAccount(account: NewAccount): Promise<UserWithMembership> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const organization = await tx.organization.create({
          data: { name: account.organizationName, cvr: account.cvr },
        });
        if (account.resourceTypeNames.length > 0) {
          await tx.resourceType.createMany({
            data: account.resourceTypeNames.map((name) => ({
              organizationId: organization.id,
              name,
            })),
            skipDuplicates: true,
          });
        }
        return tx.user.create({
          data: {
            email: account.email,
            passwordHash: account.passwordHash,
            firstName: account.firstName,
            lastName: account.lastName,
            memberships: { create: { organizationId: organization.id, role: "admin" } },
          },
          include: ME_INCLUDE,
        });
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException("email_taken");
      throw error;
    }
  }

  findUserByEmail(email: string): Promise<UserWithMembership | null> {
    return this.prisma.user.findUnique({ where: { email }, include: ME_INCLUDE });
  }

  findUserById(id: string): Promise<UserWithMembership | null> {
    return this.prisma.user.findUnique({ where: { id }, include: ME_INCLUDE });
  }

  async memberRole(userId: string, organizationId: string): Promise<MemberRole | null> {
    const membership = await this.prisma.membership.findUnique({
      where: { userId_organizationId: { userId, organizationId } },
      select: { role: true },
    });
    return membership?.role ?? null;
  }

  updateUser(id: string, data: Prisma.UserUpdateInput): Promise<UserWithMembership> {
    return this.prisma.user.update({ where: { id }, data, include: ME_INCLUDE });
  }

  async createRefreshToken(token: NewRefreshToken): Promise<void> {
    await this.prisma.refreshToken.create({ data: token });
  }

  findRefreshToken(tokenHash: string) {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  /**
   * Revokes one refresh token and stores its successor. Returns false when the token was
   * revoked in the meantime (a parallel refresh), so it is never rotated twice.
   */
  async rotateRefreshToken(id: string, next: NewRefreshToken): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const revoked = await tx.refreshToken.updateMany({
        where: { id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (revoked.count === 0) return false;
      await tx.refreshToken.create({ data: next });
      return true;
    });
  }

  async revokeFamily(family: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { family, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /** The user's signed-in devices: rotation leaves one live token per family. */
  activeSessions(userId: string) {
    return this.prisma.refreshToken.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      select: { family: true, userAgent: true, createdAt: true },
    });
  }

  /** Ends one of the user's sessions; false when it isn't theirs or already ended. */
  async revokeUserFamily(userId: string, family: string): Promise<boolean> {
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { userId, family, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return count > 0;
  }

  /** Sets the new password and ends every session but the one it was changed from. */
  async changePassword(
    userId: string,
    passwordHash: string,
    keepFamily: string | null,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { passwordHash } });
      await tx.refreshToken.updateMany({
        where: {
          userId,
          revokedAt: null,
          ...(keepFamily && { family: { not: keepFamily } }),
        },
        data: { revokedAt: new Date() },
      });
    });
  }

  async createActivationToken(userId: string, tokenHash: string, expiresAt: Date) {
    await this.prisma.activationToken.create({ data: { userId, tokenHash, expiresAt } });
  }

  /** Uses an activation token and activates its user; null when unknown, used or expired. */
  async activate(tokenHash: string): Promise<UserWithMembership | null> {
    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const token = await tx.activationToken.findUnique({ where: { tokenHash } });
      if (!token) return null;

      const used = await tx.activationToken.updateMany({
        where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (used.count === 0) return null;

      await tx.user.updateMany({
        where: { id: token.userId, activatedAt: null },
        data: { activatedAt: now },
      });
      return tx.user.findUnique({ where: { id: token.userId }, include: ME_INCLUDE });
    });
  }

  async createPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date) {
    await this.prisma.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } });
  }

  /**
   * Uses a reset token, sets the new password and activates the account if it wasn't yet; every
   * session of the user is ended. Returns
   * false when the token is unknown, used or expired.
   */
  async resetPassword(tokenHash: string, passwordHash: string): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const token = await tx.passwordResetToken.findUnique({ where: { tokenHash } });
      if (!token) return false;

      const used = await tx.passwordResetToken.updateMany({
        where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (used.count === 0) return false;

      await tx.user.update({ where: { id: token.userId }, data: { passwordHash } });
      await tx.user.updateMany({
        where: { id: token.userId, activatedAt: null },
        data: { activatedAt: now },
      });
      await tx.refreshToken.updateMany({
        where: { userId: token.userId, revokedAt: null },
        data: { revokedAt: now },
      });
      return true;
    });
  }
}
