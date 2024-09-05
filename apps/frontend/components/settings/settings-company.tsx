"use client";

import { SettingsCompanyForm } from "@/components/settings/settings-company-form";
import { useSettingsCompany } from "@/hooks/settings/use-settings-company";

export function SettingsCompany() {
  const { organization } = useSettingsCompany();

  return organization && <SettingsCompanyForm organization={organization} />;
}
