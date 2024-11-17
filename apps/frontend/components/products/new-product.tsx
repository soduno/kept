"use client";

import { ProductFields } from "@/components/products/product-fields";
import { ProductPrices } from "@/components/products/product-prices";
import { ProductSidebar } from "@/components/products/product-sidebar";
import { ProductStock } from "@/components/products/product-stock";
import { ProductTypePicker } from "@/components/products/product-type-picker";
import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { PageHeader } from "@/components/ui/page-header";
import { PRODUCTS_HREF } from "@/constants/navigation/navigation.constants";
import { useNewProduct } from "@/hooks/products/use-new-product";
import "@/scss/components/products/new-product.scss";

export function NewProduct() {
  const product = useNewProduct();

  return (
    <form className="new_product" ref={product.formRef} onSubmit={product.submit} noValidate>
      <PageHeader
        title="Nyt produkt"
        subtitle={product.savedAs ?? undefined}
        back={{ href: PRODUCTS_HREF, label: "Produkter" }}
      >
        {product.summary && (
          <>
            <ActionButton tone="quiet" onClick={product.saveDraft} disabled={product.busy}>
              Gem kladde
            </ActionButton>
            <ActionButton tone="primary" onClick={product.publish} busy={product.busy}>
              {product.busy ? "Gemmer…" : "Udgiv"}
            </ActionButton>
          </>
        )}
      </PageHeader>
      <FormError message={product.error} />
      <div className="new_product_body">
        <div className="new_product_main">
          <ProductTypePicker
            typeId={product.typeId}
            options={product.typeOptions}
            onChoose={product.chooseType}
            summary={product.summary}
          />
          {product.summary && (
            <div key={product.typeId} className="new_product_sections">
              <ProductFields summary={product.summary} fields={product.fields} />
              <ProductStock
                stock={product.stock}
                stockMax={product.stockMax}
                onChange={product.changeStock}
              />
              <ProductPrices typeName={product.summary.name} fields={product.priceFields} />
            </div>
          )}
        </div>
        {product.summary && <ProductSidebar accountingChoices={product.accountingChoices} />}
      </div>
    </form>
  );
}
