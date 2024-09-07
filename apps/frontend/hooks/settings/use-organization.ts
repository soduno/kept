"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchOrganization } from "@/lib/api/organization/organization.api";
import { organizationKeys } from "@/lib/api/organization/organization.keys";

export function useOrganization() {
  const client = useApi();

  return useQuery({
    queryKey: organizationKeys.detail(),
    queryFn: () => fetchOrganization(client),
  });
}
