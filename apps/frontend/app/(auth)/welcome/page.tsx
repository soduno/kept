import type { Metadata } from "next";
import { WelcomeScreen } from "@/components/auth/welcome-screen";

export const metadata: Metadata = {
  title: "Kom i gang · Kept",
};

export default function WelcomePage() {
  return <WelcomeScreen />;
}
