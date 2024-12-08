import { existsSync } from "node:fs";
import { z } from "zod";

const ROOT_ENV_FILE = "../../.env";
const SECRET_MIN = 32;

// The monorepo keeps one .env at the root. Variables already set (as in tests) win.
if (existsSync(ROOT_ENV_FILE)) {
  process.loadEnvFile(ROOT_ENV_FILE);
}

/** A key that may be left empty in .env; empty counts as not set. */
const OptionalKey = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || null);

const SMTP_DEFAULT_PORT = 587;

const EnvSchema = z
  .object({
    DATABASE_URL: z.url(),
    REDIS_URL: z.url(),
    API_PORT: z.coerce.number().int().positive().default(4030),
    JWT_SECRET: z.string().min(SECRET_MIN),
    /** The browser reaches the API through the frontend's /api proxy, so the cookie lives there. */
    REFRESH_COOKIE_PATH: z.string().startsWith("/").default("/api/auth"),
    /** Proxies whose X-Forwarded-For is believed for rate limits; locally the Next.js dev server. */
    TRUST_PROXY: z.string().trim().min(1).default("loopback"),
    /** Where the browser opens the app; links in e-mails point here. */
    APP_URL: z.url(),
    /** The API as browsers and providers reach it; integration callbacks come back here. */
    API_PUBLIC_URL: z.url().optional(),
    /** Encrypts integration keys at rest. Without it no real accounting system can be connected. */
    INTEGRATION_SECRET: OptionalKey.refine((value) => value === null || value.length >= SECRET_MIN),
    /** Kept's own e-conomic app; each company grants it access to their agreement. */
    ECONOMIC_APP_PUBLIC_TOKEN: OptionalKey,
    ECONOMIC_APP_SECRET_TOKEN: OptionalKey,
    /** Without SMTP_HOST, mails are written to the API log instead of sent. */
    SMTP_HOST: OptionalKey,
    /** 465 is implicit TLS; any other port upgrades with STARTTLS. */
    SMTP_PORT: z.preprocess(
      (value) => value || undefined,
      z.coerce.number().int().positive().default(SMTP_DEFAULT_PORT),
    ),
    SMTP_USER: OptionalKey,
    SMTP_PASS: OptionalKey,
    MAIL_FROM: OptionalKey,
    /**
     * The account in the dev seed whose data "Prøv demo" copies for each visitor. Without it
     * there is no demo sign-in.
     */
    DEMO_TEMPLATE_EMAIL: OptionalKey.refine(
      (value) => value === null || z.email().safeParse(value).success,
    ),
  })
  .refine((config) => !config.SMTP_HOST || config.MAIL_FROM, {
    message: "MAIL_FROM is required when SMTP_HOST is set",
    path: ["MAIL_FROM"],
  });

export const env = EnvSchema.parse(process.env);
