import { LOGIN_POINTS, LOGIN_TIMELINE } from "@/constants/auth/auth.constants";
import "@/scss/components/auth/login-panel.scss";

export function LoginPanel() {
  return (
    <>
      <p className="login_panel_tagline">
        Hold styr på hver tid,
        <br />
        hvert lokale og hver faktura.
      </p>
      <div className="login_panel_timeline" aria-hidden="true">
        {LOGIN_TIMELINE.map((row) => (
          <div key={row.label} className="login_panel_row">
            <span className="login_panel_label">{row.label}</span>
            <span className="login_panel_track">
              {row.bars.map((bar) => (
                <span
                  key={bar.left}
                  className="login_panel_bar"
                  data-tone={bar.tone}
                  style={{ left: `${bar.left}%`, width: `${bar.width}%` }}
                />
              ))}
            </span>
          </div>
        ))}
      </div>
      <ul className="login_panel_points">
        {LOGIN_POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </>
  );
}
