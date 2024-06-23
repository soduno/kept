/** One cookie's value from a `Cookie` header, or null when it isn't there. */
export function readCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;

  for (const pair of header.split(";")) {
    const separator = pair.indexOf("=");
    if (separator === -1) continue;
    if (pair.slice(0, separator).trim() === name) {
      return decodeURIComponent(pair.slice(separator + 1).trim());
    }
  }
  return null;
}

export interface CookieOptions {
  path: string;
  secure: boolean;
  /** Seconds; without it the cookie ends with the browser session. */
  maxAge?: number;
}

/** A `Set-Cookie` value for an httpOnly, SameSite=Strict cookie. */
export function serializeCookie(name: string, value: string, options: CookieOptions): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${options.path}`,
    "HttpOnly",
    "SameSite=Strict",
  ];
  if (options.secure) parts.push("Secure");
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
  return parts.join("; ");
}
