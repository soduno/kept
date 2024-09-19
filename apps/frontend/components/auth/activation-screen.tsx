import Link from "next/link";
import type { ReactNode } from "react";
import { ActivationPanel } from "@/components/auth/activation-panel";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LOGIN_HREF } from "@/constants/auth/auth.constants";
import "@/scss/components/auth/password-screen.scss";

/** The frame shared by the check-your-mail and activate screens. */
export function ActivationScreen({ children }: { children: ReactNode }) {
  return (
    <AuthLayout
      variant="password"
      footer={
        <>
          Allerede aktiveret? <Link href={LOGIN_HREF}>Log ind</Link>
        </>
      }
      panel={<ActivationPanel />}
    >
      <div className="password_screen">{children}</div>
    </AuthLayout>
  );
}
