import type { ReactNode } from "react";
import "@/scss/components/settings/setting-row.scss";

interface SettingRowProps {
  label: string;
  hint?: string;
  hintTone?: "muted" | "success";
  /** The switch, button or value at the end of the row. */
  children?: ReactNode;
}

export function SettingRow({ label, hint, hintTone = "muted", children }: SettingRowProps) {
  return (
    <div className="setting_row">
      <span>
        {label}
        {hint && (
          <span className="setting_row_hint" data-tone={hintTone}>
            {hint}
          </span>
        )}
      </span>
      {children}
    </div>
  );
}
