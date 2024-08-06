import type { ReactNode } from "react";
import "@/scss/components/auth/text-button.scss";

interface TextButtonProps {
  /** Inline sits inside a sentence; standalone gets the design's 8px of vertical padding. */
  inline?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function TextButton({ inline = false, onClick, children }: TextButtonProps) {
  return (
    <button className="text_button" type="button" data-inline={inline} onClick={onClick}>
      {children}
    </button>
  );
}
