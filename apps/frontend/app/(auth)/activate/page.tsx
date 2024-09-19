import type { Metadata } from "next";
import { ActivateScreen } from "@/components/auth/activate-screen";

export const metadata: Metadata = {
  title: "Aktivér konto · Kept",
};

export default async function ActivatePage({ searchParams }: PageProps<"/activate">) {
  const { email, token } = await searchParams;
  return (
    <ActivateScreen
      email={typeof email === "string" ? email : null}
      token={typeof token === "string" ? token : null}
    />
  );
}
