"use client";

import type { RegisterBody } from "@kept/contracts";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { CHECK_EMAIL_PATH } from "@/constants/auth/auth.constants";
import { useApi } from "@/hooks/api/use-api";
import { register } from "@/lib/api/auth/auth.api";

/** Creates the account and sends the user to wait for the activation mail. */
export function useRegister() {
  const client = useApi();
  const router = useRouter();

  return useMutation({
    mutationFn: (body: RegisterBody) => register(client, body),
    onSuccess: (_, body) => {
      router.push(`${CHECK_EMAIL_PATH}?${new URLSearchParams({ email: body.email })}`);
    },
  });
}
