interface TurnaroundOption {
  value: number;
  label: string;
}

/** The preset choices, plus the saved value as "N min" when it isn't one of them. */
export function turnaroundOptions(
  presets: readonly TurnaroundOption[],
  current: number | undefined,
): TurnaroundOption[] {
  if (current === undefined || presets.some((option) => option.value === current)) {
    return [...presets];
  }
  return [...presets, { value: current, label: `${current} min` }].sort(
    (first, second) => first.value - second.value,
  );
}
