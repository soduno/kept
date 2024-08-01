import Link from "next/link";
import type { ReactNode } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { PasswordPanel } from "@/components/auth/password-panel";
import "@/scss/components/auth/password-screen.scss";

/** The frame shared by the forgot- and reset-password flows. */
export function PasswordScreen({ children }: { children: ReactNode }) {
  return (
    <AuthLayout
      variant="password"
      footer={<Link href="/login">‹ Tilbage til log ind</Link>}
      panel={<PasswordPanel />}
    >
      <div className="password_screen">{children}</div>
    </AuthLayout>
  );
}
