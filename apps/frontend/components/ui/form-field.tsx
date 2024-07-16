import type { ReactNode } from "react";
import "@/scss/components/ui/form-field.scss";

/** A label above one control; give the control `className="form_field_control"`. */
export function FormField({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="form_field">
      <label className="form_field_label" htmlFor={id}>
        {label}
      </label>
      {children}
    </div>
  );
}
