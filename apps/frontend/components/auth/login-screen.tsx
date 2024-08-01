import Link from "next/link";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { LoginPanel } from "@/components/auth/login-panel";

export function LoginScreen() {
  return (
    <AuthLayout
      variant="login"
      footer={
        <>
          Ny hos Kept? <Link href="/register">Opret en konto</Link>
        </>
      }
      panel={<LoginPanel />}
    >
      <LoginForm />
    </AuthLayout>
  );
}
