import { createContext } from "react";
import type { ApiClient } from "@/lib/api/api-client";

export const ApiClientContext = createContext<ApiClient | null>(null);
