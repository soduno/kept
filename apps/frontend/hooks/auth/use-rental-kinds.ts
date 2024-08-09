"use client";

import { useState } from "react";
import {
  DEFAULT_RENTAL_KIND,
  OTHER_RENTAL_KIND,
  RENTAL_KINDS,
} from "@/constants/auth/auth.constants";
import type { RentalKind, RentalKindChip } from "@/types/auth";

export function useRentalKinds() {
  const [selected, setSelected] = useState<RentalKind[]>([DEFAULT_RENTAL_KIND]);
  const [otherKind, setOtherKind] = useState("");

  const chips: RentalKindChip[] = RENTAL_KINDS.map((kind) => ({
    kind,
    pressed: selected.includes(kind),
  }));
  const showOtherKind = selected.includes(OTHER_RENTAL_KIND);
  const namedKinds: string[] = selected.filter((kind) => kind !== OTHER_RENTAL_KIND);
  const otherName = otherKind.trim();

  function toggle(kind: RentalKind) {
    setSelected((current) =>
      current.includes(kind) ? current.filter((entry) => entry !== kind) : [...current, kind],
    );
  }

  return {
    chips,
    toggle,
    showOtherKind,
    otherKind,
    setOtherKind,
    /** The resource types the new account starts with; "Andet" becomes what was typed. */
    resourceTypeNames: showOtherKind && otherName ? [...namedKinds, otherName] : namedKinds,
  };
}
