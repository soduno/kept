"use client";

import { Panel } from "@/components/ui/panel";
import { useSettingsTeam } from "@/hooks/settings/use-settings-team";
import "@/scss/components/settings/settings-team.scss";

export function SettingsTeam() {
  const { members, roles } = useSettingsTeam();

  return (
    <Panel
      title="Brugere"
      size="roomy"
      aside={
        <button className="settings_team_invite" type="button">
          + Invitér
        </button>
      }
    >
      <ul className="settings_team">
        {members.map((member) => (
          <li key={member.id} className="settings_team_member">
            <span className="settings_team_avatar" aria-hidden="true">
              {member.initials}
            </span>
            <span className="settings_team_text">
              <b className="settings_team_name">{member.name}</b>
              <span className="settings_team_note">{member.note}</span>
            </span>
            <select
              className="settings_team_role"
              aria-label={`Rolle for ${member.name}`}
              value={member.role}
              disabled
            >
              {roles.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
