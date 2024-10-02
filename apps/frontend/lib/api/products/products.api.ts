import type {
  CreateProductBody,
  InvoiceProductOption,
  ProductCategory,
  ProductDto,
  ProductOption,
} from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function createProduct(client: ApiClient, body: CreateProductBody): Promise<ProductDto> {
  return client.post("/products", body);
}

export function fetchProductOptions(client: ApiClient): Promise<ProductOption[]> {
  return client.get("/products/options");
}

export function fetchInvoiceProductOptions(client: ApiClient): Promise<InvoiceProductOption[]> {
  return client.get("/products/invoice-options");
}

export function fetchProductCategories(client: ApiClient): Promise<ProductCategory[]> {
  return client.get("/product-categories");
}
