import { Reflector } from "@nestjs/core";

export interface RateLimitRule {
  name: string;
  windowSeconds: number;
  /** Attempts per client IP in the window. */
  perIp: number;
  /** Attempts per e-mail address in the body, when the route takes one. */
  perEmail?: number;
}

/** Limits a route by `RateLimitGuard`; over the limit it answers 429 "too_many_attempts". */
export const RateLimit = Reflector.createDecorator<RateLimitRule>();
