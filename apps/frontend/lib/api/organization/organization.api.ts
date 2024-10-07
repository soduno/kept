import type { MemberDto, OrganizationDto, UpdateOrganizationBody } from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function fetchOrganization(client: ApiClient): Promise<OrganizationDto> {
  return client.get("/organization");
}

export function updateOrganization(
  client: ApiClient,
  body: UpdateOrganizationBody,
): Promise<OrganizationDto> {
  return client.put("/organization", body);
}

export function fetchMembers(client: ApiClient): Promise<MemberDto[]> {
  return client.get("/organization/members");
}
