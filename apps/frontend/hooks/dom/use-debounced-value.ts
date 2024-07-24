"use client";

import { useEffect, useState } from "react";

/** `value`, once it has stopped changing for `delayMs`. Pass a primitive: it is compared by value. */
export function useDebouncedValue<Value extends string | number | boolean>(
  value: Value,
  delayMs: number,
): Value {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return settled;
}
