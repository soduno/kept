import type { ReactNode } from "react";
import { SessionGate } from "@/components/auth/session-gate";
import { AppShell } from "@/components/navigation/app-shell";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SessionGate>
      <AppShell>{children}</AppShell>
    </SessionGate>
  );
}
