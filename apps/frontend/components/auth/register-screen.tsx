import Link from "next/link";
import { AuthLayout } from "@/components/auth/auth-layout";
import { RegisterForm } from "@/components/auth/register-form";
import { RegisterPanel } from "@/components/auth/register-panel";

export function RegisterScreen() {
  return (
    <AuthLayout
      variant="register"
      footer={
        <>
          Har du allerede en konto? <Link href="/login">Log ind</Link>
        </>
      }
      panel={<RegisterPanel />}
    >
      <RegisterForm />
    </AuthLayout>
  );
}
