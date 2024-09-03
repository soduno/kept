import type { UpdateResourceTypeBody } from "@kept/contracts";
import { FormField } from "@/components/ui/form-field";
import "@/scss/components/resource-types/resource-type-settings.scss";

interface ResourceTypeSettingsProps {
  draft: UpdateResourceTypeBody;
  rentalModes: readonly { value: string; label: string }[];
  unitModes: readonly { value: string; label: string }[];
  onName: (name: string) => void;
  onRentalMode: (mode: string) => void;
  onUnitMode: (mode: string) => void;
}

export function ResourceTypeSettings({
  draft,
  rentalModes,
  unitModes,
  onName,
  onRentalMode,
  onUnitMode,
}: ResourceTypeSettingsProps) {
  return (
    <div className="resource_type_settings">
      <FormField id="type-name" label="Navn på typen">
        <input
          id="type-name"
          className="form_field_control"
          value={draft.name}
          onChange={(event) => onName(event.target.value)}
        />
      </FormField>
      <FormField id="rental-mode" label="Udlejes som">
        <select
          id="rental-mode"
          className="form_field_control"
          value={draft.rentalMode}
          onChange={(event) => onRentalMode(event.target.value)}
        >
          {rentalModes.map((mode) => (
            <option key={mode.value} value={mode.value}>
              {mode.label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="copies" label="Eksemplarer">
        <select
          id="copies"
          className="form_field_control"
          value={draft.unitMode}
          onChange={(event) => onUnitMode(event.target.value)}
        >
          {unitModes.map((mode) => (
            <option key={mode.value} value={mode.value}>
              {mode.label}
            </option>
          ))}
        </select>
      </FormField>
    </div>
  );
}
