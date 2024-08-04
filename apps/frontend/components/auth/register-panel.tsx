import { REGISTER_STEPS } from "@/constants/auth/auth.constants";
import "@/scss/components/auth/register-panel.scss";

export function RegisterPanel() {
  return (
    <>
      <p className="register_panel_tagline">
        Klar til første booking
        <br />
        på få minutter.
      </p>
      <ol className="register_panel_steps">
        {REGISTER_STEPS.map((step, index) => (
          <li key={step.title} className="register_panel_step">
            <span className="register_panel_number">{index + 1}</span>
            <span>
              <b className="register_panel_title">{step.title}</b>
              <span className="register_panel_text">{step.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
