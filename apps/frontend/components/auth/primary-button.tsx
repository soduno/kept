import Link from "next/link";
import type { ReactNode } from "react";
import "@/scss/components/auth/primary-button.scss";

type PrimaryButtonProps =
  | { href: string; children: ReactNode }
  | {
      href?: undefined;
      type?: "button" | "submit";
      disabled?: boolean;
      /** While the button's request runs: inactive, and announced as busy. */
      busy?: boolean;
      children: ReactNode;
    };

/** The screen's one brand button; given `href` it renders as a link that looks the same. */
export function PrimaryButton(props: PrimaryButtonProps) {
  if (props.href !== undefined) {
    return (
      <Link className="primary_button" href={props.href}>
        {props.children}
      </Link>
    );
  }

  return (
    <button
      className="primary_button"
      type={props.type ?? "button"}
      disabled={props.disabled || props.busy}
      aria-busy={props.busy}
    >
      {props.children}
    </button>
  );
}
