import { SettingRow } from "@/components/settings/setting-row";
import { Panel } from "@/components/ui/panel";
import type { Subscription } from "@/types/settings";
import "@/scss/components/settings/settings-subscription.scss";

export function SettingsSubscription({ subscription }: { subscription: Subscription }) {
  return (
    <Panel title="Abonnement" size="roomy">
      <div className="settings_subscription_plan">
        <span>
          <b className="settings_subscription_name">{subscription.plan}</b>
          <span className="settings_subscription_terms">
            {subscription.price} kr./md. · fornyes {subscription.renews}
          </span>
        </span>
        <button className="settings_subscription_change" type="button">
          Skift plan
        </button>
      </div>
      <SettingRow label="Betalingskort">
        <span className="setting_row_value">•••• {subscription.card}</span>
      </SettingRow>
    </Panel>
  );
}
