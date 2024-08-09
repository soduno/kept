"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AFTER_SIGN_IN_HREF } from "@/constants/auth/auth.constants";
import { useSession } from "@/hooks/auth/use-session";

/** Someone who is already signed in skips the login page. */
export function useSignedInRedirect() {
  const signedIn = useSession().isSuccess;
  const router = useRouter();

  useEffect(() => {
    if (signedIn) router.replace(AFTER_SIGN_IN_HREF);
  }, [signedIn, router]);
}
