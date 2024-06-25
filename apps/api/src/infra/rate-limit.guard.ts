import {
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { FastifyReply, FastifyRequest } from "fastify";
import { RateLimit } from "./rate-limit.decorator.js";
import { RateLimiter } from "./rate-limiter.js";

function emailOf(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("email" in body)) return null;
  return typeof body.email === "string" ? body.email.trim().toLowerCase() : null;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly rateLimiter: RateLimiter,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const rule = this.reflector.get(RateLimit, context.getHandler());
    const http = context.switchToHttp();
    const request = http.getRequest<FastifyRequest>();

    let waitSeconds = await this.rateLimiter.hit(
      `${rule.name}:ip:${request.ip}`,
      rule.perIp,
      rule.windowSeconds,
    );
    const email = emailOf(request.body);
    if (rule.perEmail && email) {
      const emailWait = await this.rateLimiter.hit(
        `${rule.name}:email:${email}`,
        rule.perEmail,
        rule.windowSeconds,
      );
      waitSeconds = Math.max(waitSeconds, emailWait);
    }

    if (waitSeconds > 0) {
      http.getResponse<FastifyReply>().header("retry-after", waitSeconds);
      throw new HttpException("too_many_attempts", HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}
