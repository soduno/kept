import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import "@/scss/components/auth/auth-hero-icon.scss";

export function AuthHeroIcon({ name, tone }: { name: IconName; tone?: "done" }) {
  return (
    <div className="auth_hero_icon">
      <span className="auth_hero_icon_mark" data-tone={tone}>
        <Icon name={name} size="hero" />
      </span>
    </div>
  );
}
