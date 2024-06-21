import { randomBytes, type ScryptOptions, scrypt, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";
import {
  SCRYPT_BLOCK_SIZE,
  SCRYPT_COST,
  SCRYPT_KEY_LENGTH,
  SCRYPT_MAX_MEMORY,
  SCRYPT_PARALLELISM,
  SCRYPT_SALT_BYTES,
} from "./auth.constants.js";

const SCHEME = "scrypt";

function derive(password: string, salt: Buffer, options: ScryptOptions, length: number) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, length, options, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

/**
 * Passwords are stored as `scrypt$N$r$p$salt$key` (base64url), so the cost can be raised later
 * without breaking existing hashes.
 */
@Injectable()
export class PasswordHasher {
  /** Verified against when a login names no account, so a miss takes as long as a wrong password. */
  private readonly decoy = this.hash("decoy-password-for-unknown-accounts");

  async hash(password: string): Promise<string> {
    const salt = randomBytes(SCRYPT_SALT_BYTES);
    const options = {
      N: SCRYPT_COST,
      r: SCRYPT_BLOCK_SIZE,
      p: SCRYPT_PARALLELISM,
      maxmem: SCRYPT_MAX_MEMORY,
    };
    const key = await derive(password, salt, options, SCRYPT_KEY_LENGTH);
    return [
      SCHEME,
      options.N,
      options.r,
      options.p,
      salt.toString("base64url"),
      key.toString("base64url"),
    ].join("$");
  }

  async verify(password: string, stored: string): Promise<boolean> {
    const [scheme, cost, blockSize, parallelism, salt, key] = stored.split("$");
    if (scheme !== SCHEME || !salt || !key) return false;

    const expected = Buffer.from(key, "base64url");
    const options = {
      N: Number(cost),
      r: Number(blockSize),
      p: Number(parallelism),
      maxmem: SCRYPT_MAX_MEMORY,
    };
    const actual = await derive(password, Buffer.from(salt, "base64url"), options, expected.length);
    return timingSafeEqual(actual, expected);
  }

  async verifyDecoy(password: string): Promise<void> {
    await this.verify(password, await this.decoy);
  }
}
