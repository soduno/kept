import type { NavigationDto } from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function fetchNavigation(client: ApiClient): Promise<NavigationDto> {
  return client.get("/navigation");
}
