"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { env } from "@/config/env";
import { ApiClient } from "@/lib/api/api-client";
import { ApiClientContext } from "@/lib/api/api-client-context";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const [apiClient] = useState(() => new ApiClient(env.apiUrl));

  return (
    <QueryClientProvider client={queryClient}>
      <ApiClientContext value={apiClient}>{children}</ApiClientContext>
    </QueryClientProvider>
  );
}
