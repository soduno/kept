"use client";

import type { ResetPasswordBody } from "@kept/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { confirmPasswordReset } from "@/lib/api/auth/auth.api";

export function useConfirmPasswordReset() {
  const client = useApi();

  return useMutation({
    mutationFn: (body: ResetPasswordBody) => confirmPasswordReset(client, body),
  });
}
