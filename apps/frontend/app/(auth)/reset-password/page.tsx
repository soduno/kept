import type { Metadata } from "next";
import { ResetPasswordScreen } from "@/components/auth/reset-password-screen";

export const metadata: Metadata = {
  title: "Ny adgangskode · Kept",
};

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { email, token } = await searchParams;
  return (
    <ResetPasswordScreen
      email={typeof email === "string" ? email : null}
      token={typeof token === "string" ? token : null}
    />
  );
}
