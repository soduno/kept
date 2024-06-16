import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

const ENV_FILE = "../../.env";
if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

// Migrations talk to Postgres directly (bypassing any pooler). `prisma generate`
// needs no database, so a missing URL only fails commands that connect.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL ?? "" },
});
