import type { ReactNode } from "react";
import { AppRail } from "@/components/navigation/app-rail";
import "@/scss/components/navigation/app-shell.scss";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app_shell">
      <aside className="app_shell_aside">
        <AppRail />
      </aside>
      <main className="app_shell_main">{children}</main>
    </div>
  );
}
