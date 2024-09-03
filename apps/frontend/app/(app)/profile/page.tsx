import type { Metadata } from "next";
import { SettingsScreen } from "@/components/settings/settings-screen";

export const metadata: Metadata = {
  title: "Indstillinger · Kept",
};

export default function SettingsPage() {
  return <SettingsScreen />;
}
