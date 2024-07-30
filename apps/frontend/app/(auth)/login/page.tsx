import type { Metadata } from "next";
import { LoginScreen } from "@/components/auth/login-screen";

export const metadata: Metadata = {
  title: "Log ind · Kept",
};

export default function LoginPage() {
  return <LoginScreen />;
}
