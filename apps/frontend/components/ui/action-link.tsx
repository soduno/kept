import Link from "next/link";
import type { ReactNode } from "react";
import "@/scss/components/ui/action-button.scss";

/** A page-header action that navigates, styled like `ActionButton`. */
export function ActionLink({
  href,
  tone,
  children,
}: {
  href: string;
  tone: "primary" | "quiet";
  children: ReactNode;
}) {
  return (
    <Link className="action_button" data-tone={tone} href={href}>
      {children}
    </Link>
  );
}
