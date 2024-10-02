import type { AttributeDefinition, AttributeKind } from "@kept/contracts";
import {
  FIELD_KINDS,
  NEW_FIELD_OPTIONS,
} from "@/constants/resource-types/resource-types.constants";
import type { FieldRow } from "@/types/resource-types";

function kindLabel(kind: AttributeKind): string {
  return FIELD_KINDS.find((option) => option.value === kind)?.label ?? "";
}

/**
 * A blank field of `kind` with a key no other field of the type has. A relation starts out
 * pointing at `typeId`, the type being edited.
 */
export function newField(
  kind: AttributeKind,
  existing: AttributeDefinition[],
  typeId: string,
): AttributeDefinition {
  const keys = new Set(existing.map((field) => field.key));
  let number = existing.length + 1;
  while (keys.has(`nyt_felt_${number}`)) number++;

  return {
    key: `nyt_felt_${number}`,
    label: `Nyt felt (${kindLabel(kind).toLowerCase()})`,
    kind,
    required: false,
    filterable: false,
    public: true,
    unique: false,
    options: kind === "select" || kind === "multi_select" ? NEW_FIELD_OPTIONS : [],
    relationTypeId: kind === "relation" ? typeId : null,
  };
}

interface RowState {
  justAddedKey: string | null;
  draggedKey: string | null;
  menuKey: string | null;
}

export function fieldRows(fields: AttributeDefinition[], state: RowState): FieldRow[] {
  return fields.map((field) => ({
    ...field,
    kindLabel: field.unique ? `${kindLabel(field.kind)} (unik)` : kindLabel(field.kind),
    justAdded: field.key === state.justAddedKey,
    dragging: field.key === state.draggedKey,
    menuOpen: field.key === state.menuKey,
  }));
}
