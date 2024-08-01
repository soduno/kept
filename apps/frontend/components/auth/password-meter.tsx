import type { PasswordStrength } from "@/types/auth";
import "@/scss/components/auth/password-meter.scss";

export function PasswordMeter({ strength }: { strength: PasswordStrength }) {
  return (
    <>
      <span className="password_meter" data-tone={strength.tone} aria-hidden="true">
        {strength.bars.map((filled, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the bars are a fixed row
          <span key={index} className="password_meter_bar" data-filled={filled} />
        ))}
      </span>
      <span className="password_meter_label">{strength.label}</span>
    </>
  );
}
