export const env = {
  /** Same-origin path the API is proxied under (see `rewrites` in next.config.ts). */
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "/api",
  /** Shows "Prøv demo" on the login page; the API needs DEMO_TEMPLATE_EMAIL for it to work. */
  demoLogin: process.env.NEXT_PUBLIC_DEMO_LOGIN === "true",
};
