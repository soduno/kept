import { createHmac, timingSafeEqual } from "node:crypto";
import { CONNECTABLE_PROVIDERS, type ConnectableProvider } from "@kept/contracts";
import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { env } from "../config/env.js";
import { CONNECT_STATE_TTL_SECONDS } from "./integrations.constants.js";

const StatePayload = z.object({
  organizationId: z.uuid(),
  provider: z.enum(CONNECTABLE_PROVIDERS),
  expiresAt: z.number(),
});
type StatePayload = z.infer<typeof StatePayload>;

function sign(payload: string): Buffer {
  return createHmac("sha256", env.JWT_SECRET).update(`integration-state.${payload}`).digest();
}

function decode(payload: string): unknown {
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

/**
 * The OAuth `state`: which organization started connecting which provider, signed, because the
 * provider's redirect back carries no access token.
 */
@Injectable()
export class ConnectState {
  issue(organizationId: string, provider: ConnectableProvider): string {
    const payload: StatePayload = {
      organizationId,
      provider,
      expiresAt: Date.now() + CONNECT_STATE_TTL_SECONDS * 1000,
    };
    const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
    return `${encoded}.${sign(encoded).toString("base64url")}`;
  }

  /** The organization that started connecting `provider`; null when forged, expired or another provider's. */
  verify(state: string | undefined, provider: ConnectableProvider): string | null {
    const [encoded, signature] = state?.split(".") ?? [];
    if (!encoded || !signature) return null;

    const expected = sign(encoded);
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

    const payload = StatePayload.safeParse(decode(encoded));
    if (!payload.success) return null;
    if (payload.data.provider !== provider || payload.data.expiresAt <= Date.now()) return null;
    return payload.data.organizationId;
  }
}
