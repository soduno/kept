import type { ReactNode } from "react";
import "@/scss/components/ui/panel.scss";

interface PanelProps {
  title: string;
  /** Shown at the end of the heading row, e.g. a hint or a button. */
  aside?: ReactNode;
  /** Settings pages use a little more room than forms. */
  size?: "regular" | "roomy";
  children: ReactNode;
}

export function Panel({ title, aside, size = "regular", children }: PanelProps) {
  return (
    <section className="panel" data-size={size}>
      {aside ? (
        <div className="panel_head">
          <h2 className="panel_title">{title}</h2>
          {aside}
        </div>
      ) : (
        <h2 className="panel_title">{title}</h2>
      )}
      {children}
    </section>
  );
}
