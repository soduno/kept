import type { ResourceTypeRules as Rules } from "@kept/contracts";
import { FormField } from "@/components/ui/form-field";
import "@/scss/components/resource-types/resource-type-rules.scss";

interface ResourceTypeRulesProps {
  typeName: string;
  rules: Rules;
  /** The deposit in kroner as typed; empty means none. */
  deposit: string;
  turnaroundOptions: readonly { value: number; label: string }[];
  onMinRentalDays: (days: string) => void;
  onDeposit: (kroner: string) => void;
  onTurnaround: (minutes: string) => void;
}

export function ResourceTypeRules({
  typeName,
  rules,
  deposit,
  turnaroundOptions,
  onMinRentalDays,
  onDeposit,
  onTurnaround,
}: ResourceTypeRulesProps) {
  return (
    <div className="resource_type_rules">
      <h2 className="resource_type_rules_heading">Udlejningsregler for {typeName}</h2>
      <div className="resource_type_rules_grid">
        <FormField id="min-days" label="Min. udlejningsdage">
          <input
            id="min-days"
            className="form_field_control"
            inputMode="numeric"
            type="number"
            min={1}
            value={rules.minRentalDays}
            onChange={(event) => onMinRentalDays(event.target.value)}
          />
        </FormField>
        <FormField id="deposit" label="Depositum">
          <input
            id="deposit"
            className="form_field_control"
            inputMode="decimal"
            type="number"
            min={0}
            placeholder="Intet"
            value={deposit}
            onChange={(event) => onDeposit(event.target.value)}
          />
        </FormField>
        <FormField id="buffer" label="Klargøring mellem udlejninger">
          <select
            id="buffer"
            className="form_field_control"
            value={rules.turnaroundMinutes}
            onChange={(event) => onTurnaround(event.target.value)}
          >
            {turnaroundOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>
    </div>
  );
}
