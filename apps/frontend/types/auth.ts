import type { IconName } from "@/components/ui/icon.constants";
import type { RENTAL_KINDS } from "@/constants/auth/auth.constants";

export type RentalKind = (typeof RENTAL_KINDS)[number];

export interface RentalKindChip {
  kind: RentalKind;
  pressed: boolean;
}

export type PasswordStrengthTone = "warn" | "amber" | "brand";

export interface PasswordStrength {
  bars: boolean[];
  tone: PasswordStrengthTone;
  label: string;
}

export interface TimelineRow {
  label: string;
  bars: { left: number; width: number; tone: "light" | "dark" }[];
}

/** One step of a multi-screen auth flow, such as the password reset or activation. */
export interface FlowStep {
  name: string;
  icon: IconName;
}

export interface FlowStepView extends FlowStep {
  caption: string;
  state: "done" | "current" | "upcoming";
}

export interface PasswordRequirement {
  label: string;
  met: boolean;
}
