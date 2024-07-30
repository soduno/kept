import type { Metadata } from "next";
import { ForgotPasswordScreen } from "@/components/auth/forgot-password-screen";

export const metadata: Metadata = {
  title: "Glemt adgangskode · Kept",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />;
}
