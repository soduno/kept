"use client";

import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import { PRICE_FIELD_PREFIX, PRODUCT_STATUSES } from "@/constants/products/products.constants";
import {
  PRICE_UNIT_OPTIONS,
  RENTAL_MODE_OPTIONS,
} from "@/constants/resource-types/resource-types.constants";
import { useAccountingChoices } from "@/hooks/products/use-accounting-choices";
import { useCreateProduct } from "@/hooks/products/use-create-product";
import { useProductStock } from "@/hooks/products/use-product-stock";
import { useResourceTypeList } from "@/hooks/resource-types/use-resource-type-list";
import { useResourceOptions } from "@/hooks/resources/use-resource-options";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { productBody } from "@/lib/products/product-body";
import { productFields } from "@/lib/products/product-fields";
import { typeMonogram, typeTone } from "@/lib/resource-types/resource-type-badge";
import type { ProductSaveIntent, ProductTypeSummary } from "@/types/products";

export function useNewProduct() {
  const [typeId, setTypeId] = useState("");
  const [savedAs, setSavedAs] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const types = useResourceTypeList().data ?? [];
  const resources = useResourceOptions().data ?? [];
  const createProduct = useCreateProduct();
  const accountingChoices = useAccountingChoices();
  const stock = useProductStock();

  const typeIndex = types.findIndex((type) => type.id === typeId);
  const type = types[typeIndex];
  const mode = RENTAL_MODE_OPTIONS.find((option) => option.value === type?.rentalMode);
  const summary: ProductTypeSummary | null = type
    ? {
        name: type.name,
        monogram: typeMonogram(type.name),
        tone: typeTone(typeIndex),
        meta: `${type.attributes.length} felter · ${mode?.label ?? ""} · min. ${type.rules.minRentalDays} udlejningsdage`,
        fieldCount: `${type.attributes.length} felter fra ressourcetypen`,
      }
    : null;

  function save(intent: ProductSaveIntent) {
    const form = formRef.current;
    if (!type || !form?.reportValidity()) return;

    const body = productBody(new FormData(form), intent, type);
    createProduct.mutate(body, {
      onSuccess: () => {
        const status = PRODUCT_STATUSES.find((option) => option.value === body.status);
        setSavedAs(`Produktet er gemt · ${status?.label.toLowerCase() ?? ""}`);
      },
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save("draft");
  }

  function chooseType(event: ChangeEvent<HTMLSelectElement>) {
    setTypeId(event.target.value);
    setSavedAs(null);
    createProduct.reset();
  }

  return {
    formRef,
    submit,
    saveDraft: () => save("draft"),
    publish: () => save("publish"),
    busy: createProduct.isPending,
    savedAs,
    error: createProduct.error && apiErrorMessage(createProduct.error),
    typeId,
    typeOptions: types.map((option) => ({
      value: option.id,
      label: `${option.name} (${option.attributes.length} felter)`,
    })),
    chooseType,
    summary,
    fields: type ? productFields(type.attributes, resources) : [],
    priceFields: PRICE_UNIT_OPTIONS.filter((option) => type?.priceUnits.includes(option.value)).map(
      (option) => ({
        unit: option.value,
        id: `price-${option.value}`,
        name: `${PRICE_FIELD_PREFIX}${option.value}`,
        label: option.label,
      }),
    ),
    accountingChoices,
    ...stock,
  };
}
