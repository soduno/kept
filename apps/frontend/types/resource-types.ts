import type { AttributeDefinition, PriceUnit } from "@kept/contracts";
import type { FIELD_FLAGS, TYPE_TONES } from "@/constants/resource-types/resource-types.constants";

export type FieldFlag = (typeof FIELD_FLAGS)[number]["value"];
export type TypeTone = (typeof TYPE_TONES)[number];

export interface ResourceTypeListItem {
  id: string;
  name: string;
  monogram: string;
  tone: TypeTone;
  meta: string;
  selected: boolean;
}

export interface FieldRow extends AttributeDefinition {
  kindLabel: string;
  justAdded: boolean;
  dragging: boolean;
  menuOpen: boolean;
}

export interface PriceUnitChoice {
  value: PriceUnit;
  label: string;
  selected: boolean;
}
