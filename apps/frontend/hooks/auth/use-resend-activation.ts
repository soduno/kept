"use client";

import type { ResendActivationBody } from "@kept/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { resendActivation } from "@/lib/api/auth/auth.api";

export function useResendActivation() {
  const client = useApi();

  return useMutation({
    mutationFn: (body: ResendActivationBody) => resendActivation(client, body),
  });
}
