import type { IntegrationDto } from "@kept/contracts";
import type { StatusTone } from "@/components/ui/status-pill";

export function integrationStatus(integration: IntegrationDto): {
  label: string;
  tone: StatusTone;
} {
  if (!integration.available) return { label: "Kommer snart", tone: "neutral" };
  if (integration.connected) return { label: "Forbundet", tone: "success" };
  return { label: "Ikke forbundet", tone: "neutral" };
}
