"use client";

import { SettingRow } from "@/components/settings/setting-row";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { Panel } from "@/components/ui/panel";
import { SmallButton } from "@/components/ui/small-button";
import { useSettingsSecurity } from "@/hooks/settings/use-settings-security";

export function SettingsSecurity() {
  const security = useSettingsSecurity();

  return (
    <>
      <form id={security.formId} className="settings_form" onSubmit={security.submit}>
        <Panel title="Adgangskode" size="roomy">
          <div className="settings_grid" data-columns="2">
            <FormField id="password-current" label="Nuværende adgangskode">
              <input
                id="password-current"
                className="form_field_control"
                type="password"
                autoComplete="current-password"
                required
                value={security.password.currentPassword}
                onChange={(event) => security.change("currentPassword", event.target.value)}
              />
            </FormField>
            <div />
            <FormField id="password-new" label="Ny adgangskode">
              <input
                id="password-new"
                className="form_field_control"
                type="password"
                autoComplete="new-password"
                required
                value={security.password.newPassword}
                onChange={(event) => security.change("newPassword", event.target.value)}
              />
            </FormField>
            <FormField id="password-repeat" label="Gentag ny adgangskode">
              <input
                id="password-repeat"
                className="form_field_control"
                type="password"
                autoComplete="new-password"
                required
                value={security.password.repeatPassword}
                onChange={(event) => security.change("repeatPassword", event.target.value)}
              />
            </FormField>
          </div>
          <FormError message={security.error} />
          {security.saved && <p className="settings_saved">{security.saved}</p>}
        </Panel>
      </form>
      <Panel title="To-trins-bekræftelse" size="roomy">
        <SettingRow label="Godkendelses-app" hint="Fx Google Authenticator eller 1Password">
          <input
            className="setting_row_switch"
            type="checkbox"
            aria-label="Godkendelses-app"
            defaultChecked={security.twoFactor}
          />
        </SettingRow>
      </Panel>
      <Panel title="Aktive sessioner" size="roomy">
        {security.sessions.map((session) =>
          session.current ? (
            <SettingRow
              key={session.id}
              label={session.device}
              hint="Denne enhed"
              hintTone="success"
            />
          ) : (
            <SettingRow key={session.id} label={session.device} hint={session.lastActive}>
              <SmallButton size="medium" onClick={() => security.endSession(session.id)}>
                Log ud
              </SmallButton>
            </SettingRow>
          ),
        )}
      </Panel>
    </>
  );
}
