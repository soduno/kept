import type { ReactNode } from "react";
import "@/scss/components/auth/checkbox.scss";

interface CheckboxProps {
  name: string;
  /** Submitted for the name when checked; several boxes with one name make a list. */
  value?: string;
  /** Long labels wrap, so the box aligns with their first line. */
  align?: "center" | "start";
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  children: ReactNode;
}

export function Checkbox({
  name,
  value,
  align = "center",
  checked,
  defaultChecked,
  disabled = false,
  onChange,
  children,
}: CheckboxProps) {
  return (
    <label className="checkbox" data-align={align} data-disabled={disabled}>
      <input
        className="checkbox_input"
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        onChange={onChange && ((event) => onChange(event.target.checked))}
      />
      <span>{children}</span>
    </label>
  );
}
