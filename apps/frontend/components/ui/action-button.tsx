import type { ReactNode } from "react";
import "@/scss/components/ui/action-button.scss";

interface ActionButtonProps {
  tone: "primary" | "quiet" | "danger";
  type?: "button" | "submit";
  /** The id of a form elsewhere on the page that this button submits. */
  form?: string;
  onClick?: () => void;
  disabled?: boolean;
  /** While the button's request runs: inactive, and announced as busy. */
  busy?: boolean;
  children: ReactNode;
}

/** The 44px buttons in a page header or a form: one primary, the rest quiet. */
export function ActionButton({
  tone,
  type = "button",
  form,
  onClick,
  disabled,
  busy,
  children,
}: ActionButtonProps) {
  return (
    <button
      className="action_button"
      data-tone={tone}
      type={type}
      form={form}
      onClick={onClick}
      disabled={disabled || busy}
      aria-busy={busy}
    >
      {children}
    </button>
  );
}
