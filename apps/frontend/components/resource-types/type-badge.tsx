import type { TypeTone } from "@/types/resource-types";
import "@/scss/components/resource-types/type-badge.scss";

/** A resource type's two letters on its tone, as the product form shows the chosen type. */
export function TypeBadge({ monogram, tone }: { monogram: string; tone: TypeTone }) {
  return (
    <span className="type_badge" data-tone={tone} aria-hidden="true">
      {monogram}
    </span>
  );
}
