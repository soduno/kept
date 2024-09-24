import Link from "next/link";
import { Checkbox } from "@/components/auth/checkbox";
import { ProductSelect } from "@/components/products/product-select";
import { INTEGRATIONS_HREF } from "@/constants/navigation/navigation.constants";
import { PRODUCT_STATUSES } from "@/constants/products/products.constants";
import type { AccountingChoice } from "@/types/products";
import "@/scss/components/products/product-sidebar.scss";

export function ProductSidebar({ accountingChoices }: { accountingChoices: AccountingChoice[] }) {
  return (
    <aside className="product_sidebar">
      <section className="product_sidebar_panel">
        <h2 className="product_sidebar_heading">Synlighed</h2>
        <ProductSelect id="status" name="status" label="Status" options={PRODUCT_STATUSES} />
        <Checkbox name="showOnline" defaultChecked>
          Vis i online booking
        </Checkbox>
      </section>
      <section className="product_sidebar_panel">
        <h2 className="product_sidebar_heading">Produktbilleder</h2>
        <div className="product_sidebar_drop">Træk billeder hertil</div>
      </section>
      <section className="product_sidebar_panel">
        <h2 className="product_sidebar_heading">Tags</h2>
        <div className="product_sidebar_tags">
          <label className="product_sidebar_tags_label" htmlFor="tags">
            Bruges til filtre i online booking
          </label>
          <input id="tags" name="tags" className="form_field_control" />
        </div>
      </section>
      <section className="product_sidebar_panel" data-gap="tight">
        <h2 className="product_sidebar_heading">Regnskab</h2>
        {accountingChoices.map((choice) => (
          <div key={choice.value} className="product_sidebar_choice">
            <Checkbox name="accounting" value={choice.value} disabled={!choice.connected}>
              Opret som vare i {choice.label}
            </Checkbox>
            {!choice.connected && (
              <Link className="product_sidebar_hint" href={INTEGRATIONS_HREF}>
                Forbind {choice.label} under Integrationer
              </Link>
            )}
          </div>
        ))}
      </section>
    </aside>
  );
}
