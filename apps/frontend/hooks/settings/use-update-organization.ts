"use client";

import type { UpdateOrganizationBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { SAVE_SETTINGS_MUTATION_KEY } from "@/constants/settings/settings.constants";
import { useApi } from "@/hooks/api/use-api";
import { authKeys } from "@/lib/api/auth/auth.keys";
import { updateOrganization } from "@/lib/api/organization/organization.api";
import { organizationKeys } from "@/lib/api/organization/organization.keys";

/** The organization's name is in the rail too, so the signed-in user is fetched again. */
export function useUpdateOrganization() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SAVE_SETTINGS_MUTATION_KEY,
    mutationFn: (body: UpdateOrganizationBody) => updateOrganization(client, body),
    onSuccess: (organization) => {
      queryClient.setQueryData(organizationKeys.detail(), organization);
      void queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}
