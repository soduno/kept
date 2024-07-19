import type { ReactNode } from "react";
import "@/scss/components/ui/small-button.scss";

interface SmallButtonProps {
  /** Heights of 32, 36 and 40px, as the design uses them inside cards and rows. */
  size: "small" | "medium" | "large";
  tone?: "quiet" | "warning" | "plain";
  onClick?: () => void;
  children: ReactNode;
}

/** A secondary button inside a card or list row, smaller than the header's `ActionButton`. */
export function SmallButton({ size, tone = "quiet", onClick, children }: SmallButtonProps) {
  return (
    <button
      className="small_button"
      data-size={size}
      data-tone={tone}
      type="button"
      onClick={onClick}
    >
      {children}
    </button>
  );
}
