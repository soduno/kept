import type { AccountingProvider, AttributeKind, PriceUnit } from "@kept/contracts";
import type { TypeTone } from "@/types/resource-types";

/** An accounting system the product can be created in; only a connected one can be chosen. */
export interface AccountingChoice {
  value: AccountingProvider;
  label: string;
  connected: boolean;
}

/** Which header button saved the form: a draft, or the status chosen in the sidebar. */
export type ProductSaveIntent = "draft" | "publish";

/** One of the chosen type's fields, as the product form renders it. */
export interface ProductFieldView {
  id: string;
  name: string;
  label: string;
  kind: AttributeKind;
  required: boolean;
  unique: boolean;
  options: { value: string; label: string }[];
  /** Long text takes the grid's whole row. */
  wide: boolean;
}

export interface ProductPriceField {
  unit: PriceUnit;
  id: string;
  name: string;
  label: string;
}

/** The chosen type's badge and the line beside it. */
export interface ProductTypeSummary {
  name: string;
  monogram: string;
  tone: TypeTone;
  meta: string;
  fieldCount: string;
}
