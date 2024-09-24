import { ATTRIBUTE_LONG_TEXT_MAX, ATTRIBUTE_TEXT_MAX, ATTRIBUTE_URL_MAX } from "@kept/contracts";
import { Checkbox } from "@/components/auth/checkbox";
import { UPLOAD_TEXTS } from "@/constants/products/products.constants";
import type { ProductFieldView } from "@/types/products";

/** The control for one of the type's fields, by the field's kind. */
function FieldControl({ field }: { field: ProductFieldView }) {
  const control = {
    id: field.id,
    name: field.name,
    className: "form_field_control",
    required: field.required,
  };

  switch (field.kind) {
    case "long_text":
      return <textarea {...control} maxLength={ATTRIBUTE_LONG_TEXT_MAX} />;
    case "number":
      return <input {...control} inputMode="decimal" placeholder="0" />;
    case "money":
      return <input {...control} inputMode="decimal" placeholder="0,00" />;
    case "date":
      return <input {...control} type="date" />;
    case "link":
      return <input {...control} type="url" maxLength={ATTRIBUTE_URL_MAX} placeholder="https://" />;
    case "select":
    case "relation":
      return (
        <select {...control} defaultValue="">
          <option value="">Vælg…</option>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "multi_select":
      return (
        <fieldset className="product_fields_chips" aria-labelledby={`${field.id}-label`}>
          {field.options.map((option) => (
            <label key={option.value} className="product_fields_chip">
              <input
                className="product_fields_chip_input"
                type="checkbox"
                name={field.name}
                value={option.value}
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      );
    case "boolean":
      return (
        <div className="product_fields_bool">
          <Checkbox name={field.name}>Ja</Checkbox>
        </div>
      );
    case "image":
    case "file":
      return <div className="product_fields_drop">{UPLOAD_TEXTS[field.kind]}</div>;
    default:
      return <input {...control} maxLength={ATTRIBUTE_TEXT_MAX} placeholder={field.label} />;
  }
}

export function ProductAttributeField({ field }: { field: ProductFieldView }) {
  return (
    <div className="product_fields_field" data-wide={field.wide}>
      <label id={`${field.id}-label`} className="form_field_label" htmlFor={field.id}>
        {field.label}
        {field.required && <span className="new_product_required">*</span>}
      </label>
      <FieldControl field={field} />
      {field.unique && <span className="form_field_hint">Skal være unik</span>}
    </div>
  );
}
