import { ICON_PATHS, ICON_SIZES, type IconName, type IconSize } from "./icon.constants";

interface IconProps {
  name: IconName;
  size: IconSize;
  strokeWidth?: number;
  /** The design draws a few icons with square line ends. */
  square?: boolean;
}

export function Icon({ name, size, strokeWidth = 2, square = false }: IconProps) {
  const pixels = ICON_SIZES[size];

  return (
    <svg
      width={pixels}
      height={pixels}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={square ? undefined : "round"}
      strokeLinejoin={square ? undefined : "round"}
      aria-hidden="true"
    >
      {ICON_PATHS[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
