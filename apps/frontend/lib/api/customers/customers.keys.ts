import type { CustomerQuery } from "@kept/contracts";

export const customerKeys = {
  all: ["customers"] as const,
  lists: () => [...customerKeys.all, "list"] as const,
  list: (query: Omit<CustomerQuery, "cursor">) => [...customerKeys.lists(), query] as const,
  summary: () => [...customerKeys.all, "summary"] as const,
  options: () => [...customerKeys.all, "options"] as const,
  detail: (id: string) => [...customerKeys.all, "detail", id] as const,
};
