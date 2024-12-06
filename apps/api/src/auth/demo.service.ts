import { randomBytes } from "node:crypto";
import { type DevSeed, readDevSeed, seedShiftDays, uuidv7 } from "@kept/db";
import {
  Injectable,
  Logger,
  NotFoundException,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from "@nestjs/common";
import { env } from "../config/env.js";
import {
  DEMO_EMAIL_DOMAIN,
  DEMO_SWEEP_INTERVAL_MS,
  DEMO_TTL_SECONDS,
  TOKEN_BYTES,
} from "./auth.constants.js";
import type { UserWithMembership } from "./auth.repository.js";
import { DemoRepository } from "./demo.repository.js";
import { demoCopy } from "./demo-copy.js";
import { PasswordHasher } from "./password-hasher.js";

/** "Prøv demo": every visitor gets their own copy of the demo account, deleted after two hours. */
@Injectable()
export class DemoService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(DemoService.name);
  private seed: Promise<DevSeed> | null = null;
  private sweep: NodeJS.Timeout | null = null;

  constructor(
    private readonly demoRepository: DemoRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  onApplicationBootstrap(): void {
    if (!env.DEMO_TEMPLATE_EMAIL) return;
    this.sweep = setInterval(() => {
      this.deleteExpired().catch((error: unknown) => this.logger.error(error));
    }, DEMO_SWEEP_INTERVAL_MS);
    this.sweep.unref();
  }

  onModuleDestroy(): void {
    if (this.sweep) clearInterval(this.sweep);
  }

  async createAccount(): Promise<UserWithMembership> {
    const templateEmail = env.DEMO_TEMPLATE_EMAIL;
    if (!templateEmail) throw new NotFoundException("demo_disabled");
    this.seed ??= readDevSeed();
    const seed = await this.seed;
    const copy = demoCopy(seed, templateEmail);
    if (!copy) throw new NotFoundException("demo_disabled");

    const userId = uuidv7();
    return this.demoRepository.createAccount({
      copy,
      userId,
      email: `demo-${userId}@${DEMO_EMAIL_DOMAIN}`,
      // Nobody signs in with a password; the account is only reached through "Prøv demo".
      passwordHash: await this.passwordHasher.hash(randomBytes(TOKEN_BYTES).toString("base64url")),
      expiresAt: new Date(Date.now() + DEMO_TTL_SECONDS * 1000),
      shiftDays: seedShiftDays(seed.savedOn),
    });
  }

  deleteExpired(): Promise<void> {
    return this.demoRepository.deleteExpired();
  }
}
