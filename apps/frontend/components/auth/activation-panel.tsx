import { Icon } from "@/components/ui/icon";
import "@/scss/components/auth/password-panel.scss";

export function ActivationPanel() {
  return (
    <>
      <span className="password_panel_icon">
        <Icon name="shield-check" size="panel" square />
      </span>
      <p className="password_panel_tagline">
        Ét klik,
        <br />
        så er du i gang.
      </p>
      <p className="password_panel_text">
        Vi bekræfter din e-mail, så det kun er dig, der kan logge ind og modtage bookinger og
        fakturaer.
      </p>
    </>
  );
}
