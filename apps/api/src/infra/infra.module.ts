import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";
import { RateLimitGuard } from "./rate-limit.guard.js";
import { RateLimiter } from "./rate-limiter.js";
import { RedisService } from "./redis.service.js";

@Global()
@Module({
  providers: [PrismaService, RedisService, RateLimiter, RateLimitGuard],
  exports: [PrismaService, RedisService, RateLimiter, RateLimitGuard],
})
export class InfraModule {}
