"use client";

import { useIsMutating } from "@tanstack/react-query";
import { useState } from "react";
import {
  INITIAL_SETTINGS_TAB,
  SAVABLE_SETTINGS_TABS,
  SAVE_SETTINGS_MUTATION_KEY,
  SETTINGS_FORM_ID,
  SETTINGS_TABS,
} from "@/constants/settings/settings.constants";
import { SETTINGS } from "@/lib/settings/test-data";
import type { SettingsTab } from "@/types/settings";

/** The open tab; "Gem ændringer" submits that tab's form and shows busy while it saves. */
export function useSettings() {
  const [tab, setTab] = useState<SettingsTab>(INITIAL_SETTINGS_TAB);
  const saving = useIsMutating({ mutationKey: SAVE_SETTINGS_MUTATION_KEY }) > 0;

  return {
    tab,
    tabs: SETTINGS_TABS.map((option) => ({ ...option, current: option.value === tab })),
    pickTab: setTab,
    formId: SETTINGS_FORM_ID,
    savable: SAVABLE_SETTINGS_TABS.some((savable) => savable === tab),
    saving,
    saveLabel: saving ? "Gemmer…" : "Gem ændringer",
    notifications: SETTINGS.notifications,
    subscription: SETTINGS.subscription,
  };
}
