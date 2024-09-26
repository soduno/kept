import type { PriceUnit } from "@kept/contracts";
import type { PriceUnitChoice } from "@/types/resource-types";
import "@/scss/components/resource-types/resource-type-prices.scss";

interface ResourceTypePricesProps {
  typeName: string;
  units: PriceUnitChoice[];
  onToggle: (unit: PriceUnit) => void;
}

export function ResourceTypePrices({ typeName, units, onToggle }: ResourceTypePricesProps) {
  return (
    <div className="resource_type_prices">
      <div className="resource_type_prices_top">
        <h2 className="resource_type_prices_heading">Priser for {typeName}</h2>
        <span className="resource_type_prices_hint">
          Standardfelter. Kryds af, hvilke priser produkter af denne type skal have.
        </span>
      </div>
      <fieldset className="resource_type_prices_choices" aria-label="Standardpriser">
        {units.map((unit) => (
          <label key={unit.value} className="resource_type_prices_choice">
            <input
              className="resource_type_prices_input"
              type="checkbox"
              checked={unit.selected}
              onChange={() => onToggle(unit.value)}
            />
            <span className="resource_type_prices_box" aria-hidden="true">
              {unit.selected && "✓"}
            </span>
            <span>{unit.label}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
