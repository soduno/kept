import type { ChangeEvent } from "react";
import type { DraftLine, DraftLineField } from "@/types/invoices";
import "@/scss/components/invoices/invoice-line-editor.scss";

interface InvoiceLineEditorProps {
  lines: (DraftLine & { amount: string })[];
  units: readonly string[];
  vatRates: readonly number[];
  onEdit: (key: string, field: DraftLineField, value: string) => void;
  onRemove: (key: string) => void;
  onAddBlank: () => void;
  products: { id: string; label: string }[];
  onAddProduct: (event: ChangeEvent<HTMLSelectElement>) => void;
}

export function InvoiceLineEditor({
  lines,
  units,
  vatRates,
  onEdit,
  onRemove,
  onAddBlank,
  products,
  onAddProduct,
}: InvoiceLineEditorProps) {
  return (
    <section className="invoice_line_editor">
      <h2 className="invoice_line_editor_title">Fakturalinjer</h2>
      <div className="invoice_line_editor_scroll">
        <div className="invoice_line_editor_grid">
          <div className="invoice_line_editor_row" data-head="true">
            <span>Beskrivelse</span>
            <span>Antal</span>
            <span>Enhed</span>
            <span>Pris ekskl.</span>
            <span>Moms</span>
            <span className="invoice_line_editor_amount">Beløb</span>
            <span />
          </div>
          {lines.map((line) => (
            <div key={line.key} className="invoice_line_editor_row">
              <input
                className="invoice_line_editor_control"
                aria-label="Beskrivelse"
                value={line.description}
                onChange={(event) => onEdit(line.key, "description", event.target.value)}
              />
              <input
                className="invoice_line_editor_control"
                aria-label="Antal"
                type="number"
                min="0"
                value={line.quantity}
                onChange={(event) => onEdit(line.key, "quantity", event.target.value)}
              />
              <select
                className="invoice_line_editor_control"
                aria-label="Enhed"
                value={line.unit}
                onChange={(event) => onEdit(line.key, "unit", event.target.value)}
              >
                {units.map((unit) => (
                  <option key={unit}>{unit}</option>
                ))}
              </select>
              <input
                className="invoice_line_editor_control"
                aria-label="Pris ekskl. moms"
                type="number"
                min="0"
                value={line.unitPrice}
                onChange={(event) => onEdit(line.key, "unitPrice", event.target.value)}
              />
              <select
                className="invoice_line_editor_control"
                aria-label="Moms"
                value={line.vatRate}
                onChange={(event) => onEdit(line.key, "vatRate", event.target.value)}
              >
                {vatRates.map((rate) => (
                  <option key={rate} value={rate}>
                    {rate} %
                  </option>
                ))}
              </select>
              <span className="invoice_line_editor_amount" data-total="true">
                {line.amount}
              </span>
              <button
                className="invoice_line_editor_remove"
                type="button"
                aria-label="Fjern linje"
                onClick={() => onRemove(line.key)}
              >
                ×
              </button>
            </div>
          ))}
          {lines.length === 0 && (
            <div className="invoice_line_editor_empty">Fakturaen har ingen linjer endnu.</div>
          )}
        </div>
      </div>
      <div className="invoice_line_editor_tools">
        <button className="invoice_line_editor_blank" type="button" onClick={onAddBlank}>
          + Tom linje
        </button>
        <label className="invoice_line_editor_product_label" htmlFor="invoice-product">
          Tilføj produkt
        </label>
        <select
          id="invoice-product"
          className="invoice_line_editor_control"
          data-width="product"
          value=""
          onChange={onAddProduct}
        >
          <option value="">Vælg produkt…</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.label}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
