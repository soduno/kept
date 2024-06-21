import { createParamDecorator, type ExecutionContext, UnauthorizedException } from "@nestjs/common";
import type { AuthenticatedRequest } from "./jwt-auth.guard.js";

/** The signed-in user's id; use behind `JwtAuthGuard`. */
export const UserId = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
  if (!request.auth) throw new UnauthorizedException("invalid_access_token");
  return request.auth.sub;
});
