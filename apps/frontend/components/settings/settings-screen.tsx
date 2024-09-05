"use client";

import { SettingsCompany } from "@/components/settings/settings-company";
import { SettingsNotifications } from "@/components/settings/settings-notifications";
import { SettingsProfile } from "@/components/settings/settings-profile";
import { SettingsSecurity } from "@/components/settings/settings-security";
import { SettingsSubscription } from "@/components/settings/settings-subscription";
import { SettingsTeam } from "@/components/settings/settings-team";
import { ActionButton } from "@/components/ui/action-button";
import { PageHeader } from "@/components/ui/page-header";
import { useSettings } from "@/hooks/settings/use-settings";
import "@/scss/components/settings/settings-screen.scss";

export function SettingsScreen() {
  const settings = useSettings();

  return (
    <>
      <PageHeader title="Indstillinger" subtitle="Din profil og virksomhedens opsætning">
        <ActionButton
          tone="primary"
          type="submit"
          form={settings.formId}
          disabled={!settings.savable}
          busy={settings.saving}
        >
          {settings.saveLabel}
        </ActionButton>
      </PageHeader>
      <div className="settings_screen">
        <nav className="settings_screen_nav" aria-label="Indstillinger">
          {settings.tabs.map((tab) => (
            <button
              key={tab.value}
              className="settings_screen_tab"
              type="button"
              aria-current={tab.current ? "page" : undefined}
              onClick={() => settings.pickTab(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="settings_screen_content">
          {settings.tab === "profile" && <SettingsProfile />}
          {settings.tab === "security" && <SettingsSecurity />}
          {settings.tab === "notifications" && (
            <SettingsNotifications notifications={settings.notifications} />
          )}
          {settings.tab === "company" && <SettingsCompany />}
          {settings.tab === "team" && <SettingsTeam />}
          {settings.tab === "subscription" && (
            <SettingsSubscription subscription={settings.subscription} />
          )}
        </div>
      </div>
    </>
  );
}
