import { FormField } from "@/components/ui/form-field";

interface ProductSelectProps {
  id: string;
  name: string;
  label: string;
  options: readonly { value: string; label: string }[];
}

/** A labelled select, as the product form uses throughout. */
export function ProductSelect({ id, name, label, options }: ProductSelectProps) {
  return (
    <FormField id={id} label={label}>
      <select id={id} name={name} className="form_field_control">
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
