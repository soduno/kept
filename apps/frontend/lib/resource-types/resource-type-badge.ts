import { TYPE_TONES } from "@/constants/resource-types/resource-types.constants";
import type { TypeTone } from "@/types/resource-types";

/** "Bøger" → "Bø": the two letters on the type's badge. */
export function typeMonogram(name: string): string {
  return name.slice(0, 2);
}

/** Types take the badge colours in turn, in the order they were created. */
export function typeTone(index: number): TypeTone {
  return TYPE_TONES[index % TYPE_TONES.length] ?? "neutral";
}
