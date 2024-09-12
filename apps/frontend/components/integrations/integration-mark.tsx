import type { IntegrationProvider } from "@kept/contracts";
import "@/scss/components/integrations/integration-mark.scss";

export function IntegrationMark({
  provider,
  monogram,
}: {
  provider: IntegrationProvider;
  monogram: string;
}) {
  return (
    <span className="integration_mark" data-provider={provider} aria-hidden="true">
      {monogram}
    </span>
  );
}
