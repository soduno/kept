import type {
  CreateResourceTypeBody,
  ResourceTypeDto,
  UpdateResourceTypeBody,
} from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function fetchResourceTypes(client: ApiClient): Promise<ResourceTypeDto[]> {
  return client.get("/resource-types");
}

export function createResourceType(
  client: ApiClient,
  body: CreateResourceTypeBody,
): Promise<ResourceTypeDto> {
  return client.post("/resource-types", body);
}

export function updateResourceType(
  client: ApiClient,
  id: string,
  body: UpdateResourceTypeBody,
): Promise<ResourceTypeDto> {
  return client.put(`/resource-types/${id}`, body);
}
