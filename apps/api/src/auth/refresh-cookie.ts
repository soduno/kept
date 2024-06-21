import { Injectable } from "@nestjs/common";
import type { FastifyReply, FastifyRequest } from "fastify";
import { readCookie, serializeCookie } from "../common/cookies.js";
import { env } from "../config/env.js";
import { REFRESH_COOKIE, REMEMBERED_REFRESH_TTL_SECONDS } from "./auth.constants.js";

/** The refresh token's httpOnly cookie: only the auth routes under its path ever see it. */
@Injectable()
export class RefreshCookie {
  private readonly secure = env.APP_URL.startsWith("https:");

  read(request: FastifyRequest): string | null {
    return readCookie(request.headers.cookie, REFRESH_COOKIE);
  }

  /** "Husk mig" keeps the cookie after the browser closes; otherwise it ends with the session. */
  write(reply: FastifyReply, token: string, remember: boolean): void {
    const maxAge = remember ? REMEMBERED_REFRESH_TTL_SECONDS : undefined;
    reply.header(
      "set-cookie",
      serializeCookie(REFRESH_COOKIE, token, {
        path: env.REFRESH_COOKIE_PATH,
        secure: this.secure,
        maxAge,
      }),
    );
  }

  clear(reply: FastifyReply): void {
    reply.header(
      "set-cookie",
      serializeCookie(REFRESH_COOKIE, "", {
        path: env.REFRESH_COOKIE_PATH,
        secure: this.secure,
        maxAge: 0,
      }),
    );
  }
}
