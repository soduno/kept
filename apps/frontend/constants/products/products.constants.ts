import type { AccountingProvider, ProductStatus, VatClass } from "@kept/contracts";

interface Choice<Value extends string> {
  value: Value;
  label: string;
}

export const VAT_CLASSES: readonly Choice<VatClass>[] = [
  { value: "standard", label: "25 % (standard)" },
  { value: "exempt", label: "Momsfri" },
];

export const PRODUCT_STATUSES: readonly Choice<ProductStatus>[] = [
  { value: "draft", label: "Kladde" },
  { value: "published", label: "Udgivet" },
  { value: "private", label: "Privat (kun personale)" },
];

export const ACCOUNTING_SYSTEMS: readonly Choice<AccountingProvider>[] = [
  { value: "dinero", label: "Dinero" },
  { value: "economic", label: "e-conomic" },
];

export const PRODUCT_TAGS_SEPARATOR = ",";

/** Form field names: a type field's value is `attribute.<key>`, a price `price.<unit>`. */
export const ATTRIBUTE_FIELD_PREFIX = "attribute.";
export const PRICE_FIELD_PREFIX = "price.";

/** What the drop zone of an image or file field says. */
export const UPLOAD_TEXTS = {
  image: "Træk et billede hertil",
  file: "Træk en fil hertil",
} as const;
