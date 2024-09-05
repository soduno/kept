import { SettingRow } from "@/components/settings/setting-row";
import { Panel } from "@/components/ui/panel";
import type { NotificationSetting } from "@/types/settings";

export function SettingsNotifications({ notifications }: { notifications: NotificationSetting[] }) {
  return (
    <Panel title="Notifikationer" size="roomy">
      {notifications.map((notification) => (
        <SettingRow key={notification.name} label={notification.label}>
          <input
            className="setting_row_switch"
            type="checkbox"
            name={notification.name}
            aria-label={notification.label}
            defaultChecked={notification.on}
          />
        </SettingRow>
      ))}
    </Panel>
  );
}
