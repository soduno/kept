"use client";

import type { SessionDto } from "@kept/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { AFTER_SIGN_IN_HREF } from "@/constants/auth/auth.constants";
import { useApi } from "@/hooks/api/use-api";
import { authKeys } from "@/lib/api/auth/auth.keys";

/** Keeps the access token, caches the signed-in user and opens the app at `destination`. */
export function useStartSession(destination = AFTER_SIGN_IN_HREF) {
  const client = useApi();
  const queryClient = useQueryClient();
  const router = useRouter();

  return (session: SessionDto) => {
    client.setAccessToken(session.accessToken);
    queryClient.setQueryData(authKeys.me(), session.user);
    router.push(destination);
  };
}
