"use client";

import type { UpdateProfileBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { SAVE_SETTINGS_MUTATION_KEY } from "@/constants/settings/settings.constants";
import { useApi } from "@/hooks/api/use-api";
import { updateProfile } from "@/lib/api/auth/auth.api";
import { authKeys } from "@/lib/api/auth/auth.keys";
import { organizationKeys } from "@/lib/api/organization/organization.keys";

export function useUpdateProfile() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SAVE_SETTINGS_MUTATION_KEY,
    mutationFn: (body: UpdateProfileBody) => updateProfile(client, body),
    onSuccess: (me) => {
      queryClient.setQueryData(authKeys.me(), me);
      void queryClient.invalidateQueries({ queryKey: organizationKeys.members() });
    },
  });
}
