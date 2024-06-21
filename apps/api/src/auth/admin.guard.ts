import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthRepository } from "./auth.repository.js";
import type { AuthenticatedRequest } from "./jwt-auth.guard.js";

/** Lets only the organization's admins through; use after `JwtAuthGuard`. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly authRepository: AuthRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { auth } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!auth) throw new UnauthorizedException("invalid_access_token");

    const role = await this.authRepository.memberRole(auth.sub, auth.org);
    if (role !== "admin") throw new ForbiddenException("admin_only");
    return true;
  }
}
