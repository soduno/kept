import type { ChangeEvent } from "react";
import { FormField } from "@/components/ui/form-field";
import "@/scss/components/products/product-stock.scss";

interface ProductStockProps {
  stock: string;
  stockMax: number;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

/** How many identical units of the product there are; booking checks availability against it. */
export function ProductStock({ stock, stockMax, onChange }: ProductStockProps) {
  return (
    <section className="product_stock">
      <div className="product_stock_top">
        <h2 className="product_stock_heading">
          <span className="new_product_step">3</span>
          <span>Lager</span>
        </h2>
        <span className="product_stock_hint">Standardfelt på alle produkter</span>
      </div>
      <div className="product_stock_field">
        <FormField id="stock" label="Antal på lager">
          <input
            id="stock"
            name="stock"
            className="form_field_control"
            type="number"
            inputMode="numeric"
            min={0}
            max={stockMax}
            step={1}
            required
            value={stock}
            onChange={onChange}
          />
        </FormField>
        <span className="product_stock_hint">
          Hvor mange ens enheder du har. Bruges til at tjekke ledighed, når der bookes.
        </span>
      </div>
    </section>
  );
}
