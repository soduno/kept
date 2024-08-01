import { Icon } from "@/components/ui/icon";
import "@/scss/components/auth/password-panel.scss";

export function PasswordPanel() {
  return (
    <>
      <span className="password_panel_icon">
        <Icon name="lock" size="panel" square />
      </span>
      <p className="password_panel_tagline">
        Din konto er sikker,
        <br />
        også når du glemmer.
      </p>
      <p className="password_panel_text">
        Linket virker kun én gang og udløber efter 30 minutter. Vi fortæller aldrig, om en e-mail
        har en konto hos os.
      </p>
    </>
  );
}
