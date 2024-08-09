"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { LOGIN_HREF } from "@/constants/auth/auth.constants";
import { useApi } from "@/hooks/api/use-api";
import { logout } from "@/lib/api/auth/auth.api";

/** Ends the session on the server, then forgets everything this browser cached for the user. */
export function useLogout() {
  const client = useApi();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => logout(client),
    onSettled: () => {
      client.setAccessToken(null);
      router.replace(LOGIN_HREF);
      queryClient.clear();
    },
  });
}
