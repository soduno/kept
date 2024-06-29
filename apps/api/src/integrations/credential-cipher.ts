import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { z } from "zod";
import { env } from "../config/env.js";
import type { ProviderCredentials } from "./accounting-adapter.js";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;
const TAG_BYTES = 16;

const StoredCredentials = z.record(z.string(), z.string());

/** Integration tokens at rest: AES-256-GCM, stored as iv + tag + ciphertext. */
@Injectable()
export class CredentialCipher {
  encrypt(credentials: ProviderCredentials): Uint8Array<ArrayBuffer> {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, this.key(), iv);
    const encrypted = Buffer.concat([
      cipher.update(JSON.stringify(credentials), "utf8"),
      cipher.final(),
    ]);
    return new Uint8Array(Buffer.concat([iv, cipher.getAuthTag(), encrypted]));
  }

  decrypt(stored: Uint8Array): ProviderCredentials {
    const bytes = Buffer.from(stored);
    const decipher = createDecipheriv(ALGORITHM, this.key(), bytes.subarray(0, IV_BYTES));
    decipher.setAuthTag(bytes.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
    const plain = Buffer.concat([
      decipher.update(bytes.subarray(IV_BYTES + TAG_BYTES)),
      decipher.final(),
    ]);
    return StoredCredentials.parse(JSON.parse(plain.toString("utf8")));
  }

  /** Without the secret no keys can be stored; the API says so instead of storing them in clear. */
  private key(): Buffer {
    if (!env.INTEGRATION_SECRET) {
      throw new ServiceUnavailableException("integration_secret_missing");
    }
    return createHash("sha256").update(env.INTEGRATION_SECRET).digest();
  }
}
