"use client";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchMembers } from "@/lib/api/organization/organization.api";
import { organizationKeys } from "@/lib/api/organization/organization.keys";

export function useMembers() {
  const client = useApi();

  return useQuery({
    queryKey: organizationKeys.members(),
    queryFn: () => fetchMembers(client),
  });
}
