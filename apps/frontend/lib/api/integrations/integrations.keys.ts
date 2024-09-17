import type { IntegrationProvider } from "@kept/contracts";

export const integrationKeys = {
  all: ["integrations"] as const,
  lists: () => [...integrationKeys.all, "list"] as const,
  detail: (provider: IntegrationProvider) => [...integrationKeys.all, "detail", provider] as const,
  syncLog: () => [...integrationKeys.all, "sync-log"] as const,
};
