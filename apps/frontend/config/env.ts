export const env = {
  /** Same-origin path the API is proxied under (see `rewrites` in next.config.ts). */
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "/api",
};
