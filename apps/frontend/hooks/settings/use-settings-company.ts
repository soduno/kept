"use client";

import { useOrganization } from "@/hooks/settings/use-organization";

/** The company, once loaded, for the company form to start from. */
export function useSettingsCompany() {
  return { organization: useOrganization().data };
}
