"use client";

import type { MeDto } from "@kept/contracts";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { Panel } from "@/components/ui/panel";
import { SmallButton } from "@/components/ui/small-button";
import { useSettingsProfileForm } from "@/hooks/settings/use-settings-profile-form";
import "@/scss/components/settings/settings-profile.scss";

export function SettingsProfileForm({ me }: { me: MeDto }) {
  const profile = useSettingsProfileForm(me);

  return (
    <form id={profile.formId} className="settings_form" onSubmit={profile.submit}>
      <Panel title="Profil" size="roomy">
        <div className="settings_profile_photo">
          <span className="settings_profile_avatar" aria-hidden="true">
            {profile.initials}
          </span>
          <SmallButton size="large">Skift billede</SmallButton>
          <SmallButton size="large" tone="plain">
            Fjern
          </SmallButton>
        </div>
        <div className="settings_grid" data-columns="2">
          <FormField id="profile-first-name" label="Fornavn">
            <input
              id="profile-first-name"
              className="form_field_control"
              required
              value={profile.values.firstName}
              onChange={(event) => profile.change("firstName", event.target.value)}
            />
          </FormField>
          <FormField id="profile-last-name" label="Efternavn">
            <input
              id="profile-last-name"
              className="form_field_control"
              placeholder="Efternavn"
              value={profile.values.lastName}
              onChange={(event) => profile.change("lastName", event.target.value)}
            />
          </FormField>
          <FormField id="profile-email" label="E-mail">
            <input
              id="profile-email"
              className="form_field_control"
              type="email"
              readOnly
              value={profile.email}
            />
          </FormField>
          <FormField id="profile-phone" label="Telefon">
            <input
              id="profile-phone"
              className="form_field_control"
              type="tel"
              placeholder="+45"
              value={profile.values.phone}
              onChange={(event) => profile.change("phone", event.target.value)}
            />
          </FormField>
        </div>
        <FormError message={profile.error} />
        {profile.saved && <p className="settings_saved">{profile.saved}</p>}
      </Panel>
      <Panel title="Sprog og region" size="roomy">
        <div className="settings_grid" data-columns="3">
          <FormField id="profile-language" label="Sprog">
            <select
              id="profile-language"
              className="form_field_control"
              value={profile.values.locale}
              onChange={(event) => profile.chooseLocale(event.target.value)}
            >
              {profile.languages.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="profile-time-zone" label="Tidszone">
            <select
              id="profile-time-zone"
              className="form_field_control"
              value={profile.values.timeZone}
              onChange={(event) => profile.chooseTimeZone(event.target.value)}
            >
              {profile.timeZones.map((zone) => (
                <option key={zone.value} value={zone.value}>
                  {zone.label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="profile-week-start" label="Ugen starter">
            <select
              id="profile-week-start"
              className="form_field_control"
              value={profile.values.weekStartsOn}
              onChange={(event) => profile.chooseWeekStart(event.target.value)}
            >
              {profile.weekStarts.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      </Panel>
    </form>
  );
}
