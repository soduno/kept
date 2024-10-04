"use client";

import { use } from "react";
import type { ApiClient } from "@/lib/api/api-client";
import { ApiClientContext } from "@/lib/api/api-client-context";

export function useApi(): ApiClient {
  const client = use(ApiClientContext);
  if (!client) throw new Error("useApi must be used inside AppProviders");
  return client;
}
