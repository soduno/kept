import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import "@/scss/components/auth/text-field.scss";

interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className" | "onChange"> {
  id: string;
  label: string;
  /** Adds "(valgfrit)" after the label. */
  optional?: boolean;
  /** Sits at the end of the label row, like "Glemt adgangskode?". */
  labelAction?: ReactNode;
  hint?: string;
  onChange?: (value: string) => void;
  children?: ReactNode;
}

export function TextField({
  id,
  label,
  optional = false,
  labelAction,
  hint,
  onChange,
  children,
  ...input
}: TextFieldProps) {
  return (
    <div className="text_field">
      <div className="text_field_label_row">
        <label className="text_field_label" htmlFor={id}>
          {label}
          {optional && <span className="text_field_optional"> (valgfrit)</span>}
        </label>
        {labelAction}
      </div>
      <input
        id={id}
        className="text_field_input"
        onChange={
          onChange && ((event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value))
        }
        {...input}
      />
      {children}
      {hint && <span className="text_field_hint">{hint}</span>}
    </div>
  );
}
