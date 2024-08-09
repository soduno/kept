"use client";

import type { LoginBody } from "@kept/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useStartSession } from "@/hooks/auth/use-start-session";
import { login } from "@/lib/api/auth/auth.api";

export function useLogin() {
  const client = useApi();
  const startSession = useStartSession();

  return useMutation({
    mutationFn: (body: LoginBody) => login(client, body),
    onSuccess: startSession,
  });
}
