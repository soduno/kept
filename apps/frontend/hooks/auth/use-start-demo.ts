"use client";

import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useStartSession } from "@/hooks/auth/use-start-session";
import { startDemo } from "@/lib/api/auth/auth.api";

export function useStartDemo() {
  const client = useApi();
  const startSession = useStartSession();

  return useMutation({
    mutationFn: () => startDemo(client),
    onSuccess: startSession,
  });
}
