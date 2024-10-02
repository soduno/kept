import type { AttributeDefinition, ResourceOption } from "@kept/contracts";
import { ATTRIBUTE_FIELD_PREFIX } from "@/constants/products/products.constants";
import type { ProductFieldView } from "@/types/products";

/** The choices of a select field, or of a relation: the related type's resources. */
function fieldOptions(definition: AttributeDefinition, resources: ResourceOption[]) {
  if (definition.kind === "relation") {
    return resources
      .filter((resource) => resource.resourceTypeId === definition.relationTypeId)
      .map((resource) => ({ value: resource.id, label: resource.name }));
  }
  return definition.options.map((option) => ({ value: option, label: option }));
}

/** The type's fields in their order, as the product form renders them. */
export function productFields(
  definitions: AttributeDefinition[],
  resources: ResourceOption[],
): ProductFieldView[] {
  return definitions.map((definition) => ({
    id: `field-${definition.key}`,
    name: `${ATTRIBUTE_FIELD_PREFIX}${definition.key}`,
    label: definition.label,
    kind: definition.kind,
    required: definition.required,
    unique: definition.unique,
    options: fieldOptions(definition, resources),
    wide: definition.kind === "long_text",
  }));
}
