import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { PrismaService } from "../../src/infra/prisma.service.js";
import { RATE_LIMIT_KEY_PREFIX } from "../../src/infra/rate-limiter.js";
import { RedisService } from "../../src/infra/redis.service.js";

/** Empties every table (organizations and users cascade to everything else) and the rate limits. */
export async function resetDb(app: NestFastifyApplication): Promise<void> {
  await app.get(PrismaService).$executeRaw`TRUNCATE organizations, users CASCADE`;

  const redis = app.get(RedisService);
  const rateKeys = await redis.keys(`${RATE_LIMIT_KEY_PREFIX}*`);
  if (rateKeys.length > 0) await redis.del(rateKeys);
}
