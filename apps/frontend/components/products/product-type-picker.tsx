import Link from "next/link";
import type { ChangeEvent } from "react";
import { TypeBadge } from "@/components/resource-types/type-badge";
import { RESOURCE_TYPES_HREF } from "@/constants/navigation/navigation.constants";
import type { ProductTypeSummary } from "@/types/products";
import "@/scss/components/products/product-type-picker.scss";

interface ProductTypePickerProps {
  typeId: string;
  options: { value: string; label: string }[];
  onChoose: (event: ChangeEvent<HTMLSelectElement>) => void;
  summary: ProductTypeSummary | null;
}

export function ProductTypePicker({ typeId, options, onChoose, summary }: ProductTypePickerProps) {
  return (
    <section className="product_type_picker">
      <div className="product_type_picker_top">
        <label className="product_type_picker_label" htmlFor="resource-type">
          <span className="new_product_step">1</span>
          Ressourcetype<span className="new_product_required">*</span>
        </label>
        <Link className="product_type_picker_manage" href={RESOURCE_TYPES_HREF}>
          Administrér ressourcetyper ›
        </Link>
      </div>
      <select
        id="resource-type"
        className="product_type_picker_select"
        value={typeId}
        onChange={onChoose}
        data-chosen={summary !== null}
        required
      >
        <option value="" disabled>
          Vælg ressourcetype…
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {summary ? (
        <div className="product_type_picker_summary">
          <TypeBadge monogram={summary.monogram} tone={summary.tone} />
          <span>{summary.meta}</span>
        </div>
      ) : (
        <p className="product_type_picker_hint">
          Alle felter kommer fra ressourcetypen. De vises, når du har valgt en type.
        </p>
      )}
    </section>
  );
}
