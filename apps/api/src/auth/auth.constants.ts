export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

/** Without "Husk mig" the session lasts a working day; with it, a month. */
export const REFRESH_TTL_SECONDS = 12 * 60 * 60;
export const REMEMBERED_REFRESH_TTL_SECONDS = 30 * 24 * 60 * 60;

export const PASSWORD_RESET_TTL_SECONDS = 30 * 60;

/** Long enough to find the mail the next morning. */
export const ACTIVATION_TTL_SECONDS = 24 * 60 * 60;

export const REFRESH_COOKIE = "kept_refresh";

/** 32 random bytes: 43 base64url characters, for refresh and reset tokens. */
export const TOKEN_BYTES = 32;

/** scrypt cost; N = 2^15 takes about 50 ms and 32 MiB, so maxmem is raised above the default. */
export const SCRYPT_COST = 32_768;
export const SCRYPT_BLOCK_SIZE = 8;
export const SCRYPT_PARALLELISM = 1;
export const SCRYPT_KEY_LENGTH = 64;
export const SCRYPT_SALT_BYTES = 16;
export const SCRYPT_MAX_MEMORY = 64 * 1024 * 1024;

export const RESET_PASSWORD_PATH = "/reset-password";
export const ACTIVATE_PATH = "/activate";

const QUARTER_HOUR_SECONDS = 15 * 60;
const HOUR_SECONDS = 60 * 60;

/** Per address it stops guessing one password; per IP it lets an office share a connection. */
export const LOGIN_RATE_LIMIT = {
  name: "login",
  windowSeconds: QUARTER_HOUR_SECONDS,
  perIp: 30,
  perEmail: 10,
};

export const REGISTER_RATE_LIMIT = {
  name: "register",
  windowSeconds: HOUR_SECONDS,
  perIp: 10,
};

/** Each request mails someone, so the address gets few. */
export const PASSWORD_RESET_RATE_LIMIT = {
  name: "password-reset",
  windowSeconds: QUARTER_HOUR_SECONDS,
  perIp: 10,
  perEmail: 3,
};

export const RESEND_ACTIVATION_RATE_LIMIT = {
  name: "resend-activation",
  windowSeconds: QUARTER_HOUR_SECONDS,
  perIp: 10,
  perEmail: 3,
};

/** Each demo sign-in copies the demo data, so one connection gets a few an hour. */
export const DEMO_RATE_LIMIT = {
  name: "demo",
  windowSeconds: HOUR_SECONDS,
  perIp: 10,
};

/** A visitor's demo copy lives this long, then the sweep deletes it and its user. */
export const DEMO_TTL_SECONDS = 2 * HOUR_SECONDS;
export const DEMO_SWEEP_INTERVAL_MS = 5 * 60 * 1000;
export const DEMO_EMAIL_DOMAIN = "demo.kept.dk";

export const CHANGE_PASSWORD_RATE_LIMIT = {
  name: "change-password",
  windowSeconds: QUARTER_HOUR_SECONDS,
  perIp: 10,
};
