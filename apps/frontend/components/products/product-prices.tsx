import { FormField } from "@/components/ui/form-field";
import { VAT_CLASSES } from "@/constants/products/products.constants";
import type { ProductPriceField } from "@/types/products";
import "@/scss/components/products/product-prices.scss";

interface ProductPricesProps {
  typeName: string;
  fields: ProductPriceField[];
}

export function ProductPrices({ typeName, fields }: ProductPricesProps) {
  return (
    <section className="product_prices">
      <div className="product_prices_top">
        <h2 className="product_prices_heading">
          <span className="new_product_step">3</span>
          <span>Priser</span>
        </h2>
        <span className="product_prices_hint">
          Prisfelterne er valgt på ressourcetypen {typeName}
        </span>
      </div>
      <div className="product_prices_grid">
        {fields.map((field) => (
          <FormField key={field.unit} id={field.id} label={field.label}>
            <input
              id={field.id}
              name={field.name}
              className="form_field_control"
              inputMode="decimal"
              placeholder="0,00 kr."
            />
          </FormField>
        ))}
        <FormField id="vat-class" label="Moms">
          <select id="vat-class" name="vatClass" className="form_field_control">
            {VAT_CLASSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>
    </section>
  );
}
