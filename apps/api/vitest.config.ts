import { existsSync } from "node:fs";
import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

const ROOT_ENV_FILE = "../../.env";

if (existsSync(ROOT_ENV_FILE)) {
  process.loadEnvFile(ROOT_ENV_FILE);
}

export default defineConfig({
  plugins: [swc.vite()],
  test: {
    include: ["test/**/*.e2e.test.ts"],
    globalSetup: ["test/support/migrate-test-db.ts"],
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "",
      // e-conomic connects to test accounts in tests, whatever keys .env holds; Dinero's calls
      // are answered by a stubbed fetch.
      API_PUBLIC_URL: "http://api.test",
      INTEGRATION_SECRET: "test-secret-for-integration-keys-at-rest",
      ECONOMIC_APP_PUBLIC_TOKEN: "",
      ECONOMIC_APP_SECRET_TOKEN: "",
      // Tests never reach the real mail server; mails go to the log or to a spy.
      SMTP_HOST: "",
      // "Prøv demo" copies this account from the committed dev seed.
      DEMO_TEMPLATE_EMAIL: "mail@simonduun.com",
    },
    fileParallelism: false,
  },
});
