"use client";

import { useDebouncedValue } from "@/hooks/dom/use-debounced-value";

/** Whether `value` has stayed the same, compared as JSON, for `delayMs`. */
export function useSettled(value: unknown, delayMs: number): boolean {
  const current = JSON.stringify(value);
  return useDebouncedValue(current, delayMs) === current;
}
