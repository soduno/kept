import type { ReactNode } from "react";
import "@/scss/components/ui/small-button.scss";

interface SmallButtonProps {
  /** Heights of 32, 36 and 40px, as the design uses them inside cards and rows. */
  size: "small" | "medium" | "large";
  tone?: "quiet" | "warning" | "plain";
  /** For a chip that toggles or marks the chosen one of a set. */
  pressed?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

/** A secondary button inside a card or list row, smaller than the header's `ActionButton`. */
export function SmallButton({
  size,
  tone = "quiet",
  pressed,
  onClick,
  children,
}: SmallButtonProps) {
  return (
    <button
      className="small_button"
      data-size={size}
      data-tone={tone}
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
