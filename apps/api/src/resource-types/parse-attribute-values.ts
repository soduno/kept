import {
  type AttributeDefinition,
  type AttributeValues,
  attributeValuesSchema,
} from "@kept/contracts";
import { BadRequestException } from "@nestjs/common";

/** The values checked against a type's attribute definitions; 400 lists what is wrong. */
export function parseAttributeValues(
  definitions: readonly AttributeDefinition[],
  values: Record<string, unknown>,
): AttributeValues {
  const parsed = attributeValuesSchema(definitions).safeParse(values);
  if (!parsed.success) {
    throw new BadRequestException({
      message: "invalid_attributes",
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  return parsed.data;
}
