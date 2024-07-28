import type { NavigationDto } from "@kept/contracts";
import type { IconName } from "@/components/ui/icon.constants";

export interface NavigationLink {
  label: string;
  href: string;
  icon: IconName;
  /** Which of the API's counts the link shows as a badge. */
  countKey?: keyof Pick<NavigationDto, "bookingsToday" | "invoicesReady">;
  /** An accent count asks for attention; a quiet one only informs. */
  countTone?: "quiet" | "accent";
}

export interface NavigationSection {
  title: string;
  links: NavigationLink[];
}

export interface NavigationLinkView extends NavigationLink {
  current: boolean;
  count: number | null;
}

export interface NavigationSectionView {
  title: string;
  links: NavigationLinkView[];
}
