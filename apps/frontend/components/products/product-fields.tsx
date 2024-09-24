import Link from "next/link";
import { ProductAttributeField } from "@/components/products/product-attribute-field";
import { RESOURCE_TYPES_HREF } from "@/constants/navigation/navigation.constants";
import type { ProductFieldView, ProductTypeSummary } from "@/types/products";
import "@/scss/components/ui/form-field.scss";
import "@/scss/components/products/product-fields.scss";

interface ProductFieldsProps {
  summary: ProductTypeSummary;
  fields: ProductFieldView[];
}

export function ProductFields({ summary, fields }: ProductFieldsProps) {
  return (
    <section className="product_fields">
      <div className="product_fields_top">
        <h2 className="product_fields_heading">
          <span className="new_product_step">2</span>
          <span>Felter for {summary.name}</span>
        </h2>
        <span className="product_fields_count" data-tone={summary.tone}>
          {summary.fieldCount}
        </span>
      </div>
      {fields.length === 0 ? (
        <p className="product_fields_empty">{summary.name} har ingen felter endnu.</p>
      ) : (
        <div className="product_fields_grid">
          {fields.map((field) => (
            <ProductAttributeField key={field.id} field={field} />
          ))}
        </div>
      )}
      <p className="product_fields_note">
        Mangler der et felt? Tilføj det på ressourcetypen{" "}
        <Link className="product_fields_link" href={RESOURCE_TYPES_HREF}>
          {summary.name}
        </Link>
        , så kommer det med på alle produkter af den type.
      </p>
    </section>
  );
}
