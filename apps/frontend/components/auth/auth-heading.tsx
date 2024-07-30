import type { ReactNode } from "react";
import "@/scss/components/auth/auth-heading.scss";

interface AuthHeadingProps {
  title: string;
  /** The design loosens the lead's line height where it runs to two lines. */
  relaxed?: boolean;
  children?: ReactNode;
}

export function AuthHeading({ title, relaxed = false, children }: AuthHeadingProps) {
  return (
    <div className="auth_heading">
      <h1 className="auth_heading_title">{title}</h1>
      {children && (
        <p className="auth_heading_lead" data-relaxed={relaxed}>
          {children}
        </p>
      )}
    </div>
  );
}
