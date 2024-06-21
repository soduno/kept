import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import { type AccessClaims, AccessTokenService } from "./access-token.service.js";

const BEARER = "Bearer ";

export interface AuthenticatedRequest extends FastifyRequest {
  auth?: AccessClaims;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly accessTokens: AccessTokenService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    const claims = header?.startsWith(BEARER)
      ? this.accessTokens.verify(header.slice(BEARER.length))
      : null;

    if (!claims) throw new UnauthorizedException("invalid_access_token");
    request.auth = claims;
    return true;
  }
}
