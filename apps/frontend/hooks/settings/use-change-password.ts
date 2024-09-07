"use client";

import type { ChangePasswordBody } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { SAVE_SETTINGS_MUTATION_KEY } from "@/constants/settings/settings.constants";
import { useApi } from "@/hooks/api/use-api";
import { changePassword } from "@/lib/api/auth/auth.api";
import { authKeys } from "@/lib/api/auth/auth.keys";

/** The server ends every other session, so the list is fetched again. */
export function useChangePassword() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SAVE_SETTINGS_MUTATION_KEY,
    mutationFn: (body: ChangePasswordBody) => changePassword(client, body),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: authKeys.sessions() }),
  });
}
