"use client";

import type {
  AttributeKind,
  PriceUnit,
  ResourceTypeDto,
  ResourceTypeRules,
  UpdateResourceTypeBody,
} from "@kept/contracts";
import { useState } from "react";
import { newField } from "@/lib/resource-types/resource-fields";
import type { FieldFlag } from "@/types/resource-types";

interface DraftEdit {
  typeId: string;
  draft: UpdateResourceTypeBody;
  /** The field added last, highlighted until another type is picked. */
  justAddedKey: string | null;
}

function toDraft(type: ResourceTypeDto): UpdateResourceTypeBody {
  return {
    name: type.name,
    rentalMode: type.rentalMode,
    unitMode: type.unitMode,
    attributes: type.attributes,
    priceUnits: type.priceUnits,
    rules: type.rules,
  };
}

/** `fields` with the one keyed `fromKey` moved to where `toKey` is. */
function moved<Field extends { key: string }>(fields: Field[], fromKey: string, toKey: string) {
  const from = fields.findIndex((field) => field.key === fromKey);
  const to = fields.findIndex((field) => field.key === toKey);
  const field = fields[from];
  if (!field || to === -1 || from === to) return fields;
  const rest = fields.filter((_, index) => index !== from);
  return [...rest.slice(0, to), field, ...rest.slice(to)];
}

/**
 * Unsaved changes to the selected type. Picking another type starts over from the server's
 * version, so the edit only counts while it belongs to the selected type.
 */
export function useResourceTypeDraft(selected: ResourceTypeDto | undefined) {
  const [edit, setEdit] = useState<DraftEdit | null>(null);
  const current = selected && edit?.typeId === selected.id ? edit : null;
  const draft = current?.draft ?? (selected ? toDraft(selected) : null);

  function change(update: (draft: UpdateResourceTypeBody) => UpdateResourceTypeBody) {
    if (!selected || !draft) return;
    setEdit({
      typeId: selected.id,
      draft: update(draft),
      justAddedKey: current?.justAddedKey ?? null,
    });
  }

  function addField(kind: AttributeKind) {
    if (!selected || !draft) return;
    const field = newField(kind, draft.attributes, selected.id);
    setEdit({
      typeId: selected.id,
      draft: { ...draft, attributes: [...draft.attributes, field] },
      justAddedKey: field.key,
    });
  }

  function toggleFlag(key: string, flag: FieldFlag) {
    change((value) => ({
      ...value,
      attributes: value.attributes.map((field) =>
        field.key === key ? { ...field, [flag]: !field[flag] } : field,
      ),
    }));
  }

  function togglePriceUnit(unit: PriceUnit) {
    change((value) => ({
      ...value,
      priceUnits: value.priceUnits.includes(unit)
        ? value.priceUnits.filter((chosen) => chosen !== unit)
        : [...value.priceUnits, unit],
    }));
  }

  return {
    draft,
    changed: current !== null,
    justAddedKey: current?.justAddedKey ?? null,
    setName: (name: string) => change((value) => ({ ...value, name })),
    setRentalMode: (rentalMode: UpdateResourceTypeBody["rentalMode"]) =>
      change((value) => ({ ...value, rentalMode })),
    setUnitMode: (unitMode: UpdateResourceTypeBody["unitMode"]) =>
      change((value) => ({ ...value, unitMode })),
    setRules: (rules: Partial<ResourceTypeRules>) =>
      change((value) => ({ ...value, rules: { ...value.rules, ...rules } })),
    addField,
    toggleFlag,
    moveField: (fromKey: string, toKey: string) =>
      change((value) => ({ ...value, attributes: moved(value.attributes, fromKey, toKey) })),
    removeField: (key: string) =>
      change((value) => ({
        ...value,
        attributes: value.attributes.filter((field) => field.key !== key),
      })),
    togglePriceUnit,
    discard: () => setEdit(null),
  };
}
