import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckEmailScreen } from "@/components/auth/check-email-screen";
import { REGISTER_HREF } from "@/constants/auth/auth.constants";

export const metadata: Metadata = {
  title: "Tjek din mail · Kept",
};

export default async function CheckEmailPage({ searchParams }: PageProps<"/check-email">) {
  const { email } = await searchParams;
  if (typeof email !== "string") redirect(REGISTER_HREF);
  return <CheckEmailScreen email={email} />;
}
