"use client";

import type { ReactNode } from "react";
import { useSessionGate } from "@/hooks/auth/use-session-gate";

/** Renders the signed-in app once the session is known; otherwise the visitor goes to /login. */
export function SessionGate({ children }: { children: ReactNode }) {
  const { ready } = useSessionGate();
  return ready ? children : null;
}
