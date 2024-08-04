"use client";

import { AuthHeading } from "@/components/auth/auth-heading";
import { AuthHeroIcon } from "@/components/auth/auth-hero-icon";
import { PasswordResetSteps } from "@/components/auth/password-reset-steps";
import { PrimaryButton } from "@/components/auth/primary-button";
import { TextField } from "@/components/auth/text-field";
import { FormError } from "@/components/ui/form-error";
import { useResetPassword } from "@/hooks/auth/use-reset-password";

interface ResetPasswordFlowProps {
  email: string | null;
  token: string | null;
}

export function ResetPasswordFlow({ email, token }: ResetPasswordFlowProps) {
  const {
    saved,
    steps,
    stepsLabel,
    password,
    setPassword,
    repeated,
    setRepeated,
    requirements,
    canSubmit,
    busy,
    submitLabel,
    error,
    submit,
  } = useResetPassword(token);

  if (saved) {
    return (
      <>
        <AuthHeroIcon name="check" tone="done" />
        <PasswordResetSteps steps={steps} label={stepsLabel} />
        <div className="password_screen_step">
          <AuthHeading title="Adgangskoden er ændret">
            Du er logget ud på andre enheder for en sikkerheds skyld.
          </AuthHeading>
          <PrimaryButton href="/login">Gå til log ind</PrimaryButton>
        </div>
      </>
    );
  }

  return (
    <>
      <AuthHeroIcon name="shield-lock" />
      <PasswordResetSteps steps={steps} label={stepsLabel} />
      <form className="password_screen_step" onSubmit={submit}>
        <AuthHeading title="Vælg ny adgangskode">{email && `Til kontoen ${email}`}</AuthHeading>
        <TextField
          id="reset-password"
          name="password"
          label="Ny adgangskode"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <TextField
          id="reset-password-repeat"
          name="passwordRepeat"
          label="Gentag adgangskode"
          type="password"
          autoComplete="new-password"
          value={repeated}
          onChange={setRepeated}
        />
        <ul className="password_screen_requirements">
          {requirements.map((requirement) => (
            <li key={requirement.label} data-met={requirement.met}>
              {requirement.met ? "✓" : "○"} {requirement.label}
            </li>
          ))}
        </ul>
        <FormError message={error} />
        <PrimaryButton type="submit" disabled={!canSubmit} busy={busy}>
          {submitLabel}
        </PrimaryButton>
      </form>
    </>
  );
}
