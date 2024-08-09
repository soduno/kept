"use client";

import type { RequestPasswordResetBody } from "@kept/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { requestPasswordReset } from "@/lib/api/auth/auth.api";

export function useRequestPasswordReset() {
  const client = useApi();

  return useMutation({
    mutationFn: (body: RequestPasswordResetBody) => requestPasswordReset(client, body),
  });
}
