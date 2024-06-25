import { Injectable, Logger } from "@nestjs/common";
import { z } from "zod";
import { RedisService } from "./redis.service.js";

export const RATE_LIMIT_KEY_PREFIX = "rate:";

/** Counts the attempt and starts the window on the first one, atomically. */
const HIT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return {count, redis.call('TTL', KEYS[1])}
`;

const HitReply = z.tuple([z.number(), z.number()]);

/** Fixed-window attempt counters in Redis, shared by every API instance. */
@Injectable()
export class RateLimiter {
  private readonly logger = new Logger(RateLimiter.name);

  constructor(private readonly redis: RedisService) {}

  /**
   * Counts one attempt; returns the seconds to wait when it is over the limit, else 0.
   * Without Redis the attempt is let through: a missing rate limit beats refusing every sign-in.
   */
  async hit(key: string, limit: number, windowSeconds: number): Promise<number> {
    let reply: unknown;
    try {
      reply = await this.redis.eval(HIT_SCRIPT, 1, `${RATE_LIMIT_KEY_PREFIX}${key}`, windowSeconds);
    } catch (error) {
      this.logger.warn(`Rate limit skipped, Redis failed: ${String(error)}`);
      return 0;
    }
    const [count, secondsLeft] = HitReply.parse(reply);
    return count > limit ? Math.max(secondsLeft, 1) : 0;
  }
}
