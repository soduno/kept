"use client";

import type { ActivateAccountBody } from "@kept/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useStartSession } from "@/hooks/auth/use-start-session";
import { activateAccount } from "@/lib/api/auth/auth.api";

export function useActivateAccount() {
  const client = useApi();
  const startSession = useStartSession();

  return useMutation({
    mutationFn: (body: ActivateAccountBody) => activateAccount(client, body),
    onSuccess: startSession,
  });
}
