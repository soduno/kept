import {
  ACCOUNTING_PROVIDERS,
  type AttributeDefinition,
  type AttributeValue,
  type CreateProductBody,
  PRODUCT_STATUSES,
  type ProductPrices,
  type ResourceTypeDto,
  VAT_CLASSES,
} from "@kept/contracts";
import {
  ATTRIBUTE_FIELD_PREFIX,
  PRICE_FIELD_PREFIX,
  PRODUCT_TAGS_SEPARATOR,
} from "@/constants/products/products.constants";
import { formChecked, formMoney, formNumber } from "@/lib/forms/form-number";
import { formText } from "@/lib/forms/form-text";
import type { ProductSaveIntent } from "@/types/products";

/** The form's value for `name` if it is one of `allowed`, else the first of them. */
function formChoice<Value extends string>(
  form: FormData,
  name: string,
  allowed: readonly [Value, ...Value[]],
): Value {
  const text = formText(form, name);
  return allowed.find((value) => value === text) ?? allowed[0];
}

function formList(form: FormData, name: string): string[] {
  return form.getAll(name).filter((value) => typeof value === "string");
}

function status(form: FormData, intent: ProductSaveIntent) {
  if (intent === "draft") return "draft";
  const chosen = formChoice(form, "status", PRODUCT_STATUSES);
  return chosen === "draft" ? "published" : chosen;
}

/** A field's value in the shape its kind is stored in; null when left empty. */
function attributeValue(form: FormData, definition: AttributeDefinition): AttributeValue {
  const name = `${ATTRIBUTE_FIELD_PREFIX}${definition.key}`;
  switch (definition.kind) {
    case "number":
      return formNumber(form, name);
    case "money":
      return formMoney(form, name);
    case "boolean":
      return formChecked(form, name);
    case "multi_select": {
      const chosen = formList(form, name);
      return chosen.length > 0 ? chosen : null;
    }
    case "image":
    case "file":
      return null;
    default:
      return formText(form, name).trim() || null;
  }
}

/** The new-product form as the API's body, for a product of `type`. */
export function productBody(
  form: FormData,
  intent: ProductSaveIntent,
  type: ResourceTypeDto,
): CreateProductBody {
  const attributes: Record<string, AttributeValue> = {};
  for (const definition of type.attributes) {
    const value = attributeValue(form, definition);
    if (value !== null) attributes[definition.key] = value;
  }

  const prices: ProductPrices = {};
  for (const unit of type.priceUnits) {
    const price = formMoney(form, `${PRICE_FIELD_PREFIX}${unit}`);
    if (price !== null) prices[unit] = price;
  }

  const tags = formText(form, "tags")
    .split(PRODUCT_TAGS_SEPARATOR)
    .map((tag) => tag.trim())
    .filter(Boolean);

  return {
    resourceTypeId: type.id,
    attributes,
    prices,
    vatClass: formChoice(form, "vatClass", VAT_CLASSES),
    stock: formNumber(form, "stock") ?? 1,
    status: status(form, intent),
    showInOnlineBooking: formChecked(form, "showOnline"),
    tags,
    accountingProviders: ACCOUNTING_PROVIDERS.filter((provider) =>
      formList(form, "accounting").includes(provider),
    ),
  };
}
