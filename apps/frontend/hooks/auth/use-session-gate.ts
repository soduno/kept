"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LOGIN_HREF } from "@/constants/auth/auth.constants";
import { useSession } from "@/hooks/auth/use-session";

/** Sends a visitor without a session to the login page. */
export function useSessionGate() {
  const session = useSession();
  const router = useRouter();
  const signedOut = session.isError;

  useEffect(() => {
    if (signedOut) router.replace(LOGIN_HREF);
  }, [signedOut, router]);

  return { ready: session.isSuccess };
}
