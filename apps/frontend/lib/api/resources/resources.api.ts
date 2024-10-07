import type { ResourceOption } from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function fetchResourceOptions(client: ApiClient): Promise<ResourceOption[]> {
  return client.get("/resources/options");
}
