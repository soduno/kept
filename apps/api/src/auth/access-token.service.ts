import { createHmac, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { env } from "../config/env.js";
import { ACCESS_TOKEN_TTL_SECONDS } from "./auth.constants.js";

const HEADER = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");

const ClaimsSchema = z.object({
  sub: z.uuid(),
  org: z.uuid(),
  iat: z.number().int(),
  exp: z.number().int(),
});
export type AccessClaims = z.infer<typeof ClaimsSchema>;

function sign(input: string): Buffer {
  return createHmac("sha256", env.JWT_SECRET).update(input).digest();
}

/** HS256 JWTs signed with node:crypto: the API only ever reads its own tokens. */
@Injectable()
export class AccessTokenService {
  issue(userId: string, organizationId: string): string {
    const issuedAt = Math.floor(Date.now() / 1000);
    const claims = {
      sub: userId,
      org: organizationId,
      iat: issuedAt,
      exp: issuedAt + ACCESS_TOKEN_TTL_SECONDS,
    };
    const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
    const signature = sign(`${HEADER}.${payload}`).toString("base64url");
    return `${HEADER}.${payload}.${signature}`;
  }

  /** The token's claims, or null when it is malformed, forged or expired. */
  verify(token: string): AccessClaims | null {
    const [header, payload, signature] = token.split(".");
    if (header !== HEADER || !payload || !signature) return null;

    const expected = sign(`${header}.${payload}`);
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

    const claims = ClaimsSchema.safeParse(this.decode(payload));
    if (!claims.success || claims.data.exp <= Date.now() / 1000) return null;
    return claims.data;
  }

  private decode(payload: string): unknown {
    try {
      return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    } catch {
      return null;
    }
  }
}
