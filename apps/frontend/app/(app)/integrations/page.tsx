import type { Metadata } from "next";
import { IntegrationsScreen } from "@/components/integrations/integrations-screen";

export const metadata: Metadata = {
  title: "Integrationer · Kept",
};

export default function IntegrationsPage({ searchParams }: PageProps<"/integrations">) {
  return <IntegrationsScreen searchParams={searchParams} />;
}
