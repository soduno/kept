import { execSync } from "node:child_process";

/** Applies the migrations to kept_test before any test file runs. */
export default function migrateTestDb(): void {
  execSync("pnpm --filter @kept/db migrate:deploy", {
    env: { ...process.env, DIRECT_DATABASE_URL: process.env.TEST_DATABASE_URL },
    stdio: "inherit",
  });
}
