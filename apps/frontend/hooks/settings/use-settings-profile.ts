"use client";

import { useSession } from "@/hooks/auth/use-session";

/** The signed-in user, once loaded, for the profile form to start from. */
export function useSettingsProfile() {
  return { me: useSession().data };
}
