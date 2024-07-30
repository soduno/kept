import type { ReactNode } from "react";
import { BrandMark } from "@/components/auth/brand-mark";
import "@/scss/components/auth/auth-layout.scss";

interface AuthLayoutProps {
  /** Each screen spaces its panel differently in the design. */
  variant: "login" | "register" | "password";
  children: ReactNode;
  footer: ReactNode;
  panel: ReactNode;
}

export function AuthLayout({ variant, children, footer, panel }: AuthLayoutProps) {
  return (
    <div className="auth_layout" data-variant={variant}>
      <main className="auth_layout_main">
        <div className="auth_layout_column">
          <BrandMark />
          {children}
          <p className="auth_layout_footer">{footer}</p>
        </div>
      </main>
      <aside className="auth_layout_panel">
        <div className="auth_layout_panel_content">{panel}</div>
      </aside>
    </div>
  );
}
