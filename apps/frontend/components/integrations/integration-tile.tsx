import type { IntegrationProvider } from "@kept/contracts";
import type { ReactNode } from "react";
import { IntegrationMark } from "@/components/integrations/integration-mark";
import "@/scss/components/integrations/integration-tile.scss";

interface IntegrationTileProps {
  provider: IntegrationProvider;
  name: string;
  monogram: string;
  description: string;
  /** The pill at the end of the tile. */
  end: ReactNode;
}

/** The mark, name and description of one integration, as a card's content. */
export function IntegrationTile({
  provider,
  name,
  monogram,
  description,
  end,
}: IntegrationTileProps) {
  return (
    <>
      <IntegrationMark provider={provider} monogram={monogram} />
      <span className="integration_tile_text">
        <span className="integration_tile_name">{name}</span>
        <span className="integration_tile_description">{description}</span>
      </span>
      {end}
    </>
  );
}
