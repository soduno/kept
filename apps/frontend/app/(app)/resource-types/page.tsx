import type { Metadata } from "next";
import { ResourceTypesScreen } from "@/components/resource-types/resource-types-screen";

export const metadata: Metadata = {
  title: "Ressourcetyper · Kept",
};

export default function ResourceTypesPage() {
  return <ResourceTypesScreen />;
}
