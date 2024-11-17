import type { ReactNode } from "react";
import "@/scss/components/ui/status-pill.scss";

export type StatusTone = "neutral" | "info" | "notice" | "warning" | "success";

export function StatusPill({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span className="status_pill" data-tone={tone}>
      {children}
    </span>
  );
}
