"use client";

import { SettingsProfileForm } from "@/components/settings/settings-profile-form";
import { useSettingsProfile } from "@/hooks/settings/use-settings-profile";

export function SettingsProfile() {
  const { me } = useSettingsProfile();

  return me && <SettingsProfileForm me={me} />;
}
