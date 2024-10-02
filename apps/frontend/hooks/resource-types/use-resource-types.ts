"use client";

import { useState } from "react";
import {
  FIELD_KINDS,
  NEW_RESOURCE_TYPE,
  NEW_RESOURCE_TYPE_NAME,
  ORE_PER_KRONE,
  PRICE_UNIT_OPTIONS,
  RENTAL_MODE_OPTIONS,
  TURNAROUND_OPTIONS,
  UNIT_MODE_OPTIONS,
} from "@/constants/resource-types/resource-types.constants";
import { useCreateResourceType } from "@/hooks/resource-types/use-create-resource-type";
import { useFieldHandles } from "@/hooks/resource-types/use-field-handles";
import { useResourceTypeDraft } from "@/hooks/resource-types/use-resource-type-draft";
import { useResourceTypeList } from "@/hooks/resource-types/use-resource-type-list";
import { useUpdateResourceType } from "@/hooks/resource-types/use-update-resource-type";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { fieldRows } from "@/lib/resource-types/resource-fields";
import { typeMonogram, typeTone } from "@/lib/resource-types/resource-type-badge";
import { turnaroundOptions } from "@/lib/resource-types/turnaround-options";
import { uniqueName } from "@/lib/resource-types/unique-name";
import type { ResourceTypeListItem } from "@/types/resource-types";

export function useResourceTypes() {
  const list = useResourceTypeList();
  const types = list.data ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = types.find((type) => type.id === selectedId) ?? types[0];
  const editor = useResourceTypeDraft(selected);
  const handles = useFieldHandles(editor.moveField, editor.removeField);
  const createType = useCreateResourceType();
  const updateType = useUpdateResourceType();
  const failure = updateType.error ?? createType.error;
  const draft = editor.draft;

  const items: ResourceTypeListItem[] = types.map((type, index) => {
    const attributes = type.id === selected?.id && draft ? draft.attributes : type.attributes;
    return {
      id: type.id,
      name: type.name,
      monogram: typeMonogram(type.name),
      tone: typeTone(index),
      meta: `${type.resourceCount} stk. · ${attributes.length} felter`,
      selected: type.id === selected?.id,
    };
  });

  function selectType(typeId: string) {
    setSelectedId(typeId);
    editor.discard();
    updateType.reset();
  }

  function addType() {
    const name = uniqueName(
      NEW_RESOURCE_TYPE_NAME,
      types.map((type) => type.name),
    );
    createType.mutate(
      { ...NEW_RESOURCE_TYPE, name },
      { onSuccess: (created) => selectType(created.id) },
    );
  }

  function save() {
    if (!selected || !draft) return;
    updateType.mutate({ id: selected.id, body: draft }, { onSuccess: () => editor.discard() });
  }

  function setDepositKroner(value: string) {
    editor.setRules({ deposit: value === "" ? null : Math.round(Number(value) * ORE_PER_KRONE) });
  }

  return {
    loading: list.isPending,
    types: items,
    selectType,
    addType,
    adding: createType.isPending,
    draft,
    rentalModes: RENTAL_MODE_OPTIONS,
    unitModes: UNIT_MODE_OPTIONS,
    setName: editor.setName,
    setRentalMode: (value: string) => {
      const mode = RENTAL_MODE_OPTIONS.find((option) => option.value === value);
      if (mode) editor.setRentalMode(mode.value);
    },
    setUnitMode: (value: string) => {
      const mode = UNIT_MODE_OPTIONS.find((option) => option.value === value);
      if (mode) editor.setUnitMode(mode.value);
    },
    priceUnits: PRICE_UNIT_OPTIONS.map((option) => ({
      ...option,
      selected: draft?.priceUnits.includes(option.value) ?? false,
    })),
    togglePriceUnit: editor.togglePriceUnit,
    setMinRentalDays: (value: string) => editor.setRules({ minRentalDays: Number(value) }),
    deposit: draft?.rules.deposit == null ? "" : String(draft.rules.deposit / ORE_PER_KRONE),
    setDepositKroner,
    turnaroundOptions: turnaroundOptions(TURNAROUND_OPTIONS, draft?.rules.turnaroundMinutes),
    setTurnaroundMinutes: (value: string) => editor.setRules({ turnaroundMinutes: Number(value) }),
    fieldRows: draft
      ? fieldRows(draft.attributes, {
          justAddedKey: editor.justAddedKey,
          draggedKey: handles.draggedKey,
          menuKey: handles.menuKey,
        })
      : [],
    fieldKinds: FIELD_KINDS,
    addField: editor.addField,
    toggleFlag: editor.toggleFlag,
    startDrag: handles.startDrag,
    dropOn: handles.dropOn,
    endDrag: handles.endDrag,
    toggleMenu: handles.toggleMenu,
    removeField: handles.remove,
    canSave: editor.changed,
    saving: updateType.isPending,
    saveLabel: updateType.isPending ? "Gemmer…" : "Gem ændringer",
    save,
    error: failure && apiErrorMessage(failure),
  };
}
