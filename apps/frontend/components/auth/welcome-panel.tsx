import { Icon } from "@/components/ui/icon";
import "@/scss/components/auth/password-panel.scss";

export function WelcomePanel() {
  return (
    <>
      <span className="password_panel_icon">
        <Icon name="check" size="panel" />
      </span>
      <p className="password_panel_tagline">
        Klar til første booking
        <br />
        på få minutter.
      </p>
      <p className="password_panel_text">
        Når du har en ressourcetype og et produkt, kan du tage imod bookinger. Kept advarer, før
        noget bliver dobbeltbooket.
      </p>
    </>
  );
}
