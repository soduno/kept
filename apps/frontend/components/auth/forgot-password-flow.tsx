"use client";

import { AuthHeading } from "@/components/auth/auth-heading";
import { AuthHeroIcon } from "@/components/auth/auth-hero-icon";
import { PasswordResetSteps } from "@/components/auth/password-reset-steps";
import { PrimaryButton } from "@/components/auth/primary-button";
import { TextButton } from "@/components/auth/text-button";
import { TextField } from "@/components/auth/text-field";
import { FormError } from "@/components/ui/form-error";
import { useForgotPassword } from "@/hooks/auth/use-forgot-password";

export function ForgotPasswordFlow() {
  const {
    step,
    steps,
    stepsLabel,
    email,
    setEmail,
    resetHref,
    busy,
    submitLabel,
    error,
    resent,
    resend,
    changeEmail,
    submit,
  } = useForgotPassword();

  return (
    <>
      <AuthHeroIcon name={step === 1 ? "key" : "mail"} />
      <PasswordResetSteps steps={steps} label={stepsLabel} />
      {step === 1 ? (
        <form className="password_screen_step" onSubmit={submit}>
          <AuthHeading title="Glemt adgangskode?">
            Skriv din e-mail, så sender vi et link til at vælge en ny.
          </AuthHeading>
          <TextField
            id="forgot-email"
            name="email"
            label="E-mail"
            type="email"
            placeholder="navn@firma.dk"
            autoComplete="email"
            value={email}
            onChange={setEmail}
          />
          <FormError message={error} />
          <PrimaryButton type="submit" busy={busy}>
            {submitLabel}
          </PrimaryButton>
        </form>
      ) : (
        <div className="password_screen_step">
          <AuthHeading title="Tjek din mail" relaxed>
            Hvis der findes en konto med <strong>{email}</strong>, har vi sendt et link. Det virker
            i 30 minutter.
          </AuthHeading>
          <PrimaryButton href={resetHref}>Jeg har klikket på linket</PrimaryButton>
          <p className="password_screen_note">
            Ingen mail? Tjek spam, eller{" "}
            <TextButton inline onClick={resend}>
              send igen
            </TextButton>
            .
          </p>
          {resent && (
            <div className="password_screen_status" role="status">
              Nyt link sendt.
            </div>
          )}
          <FormError message={error} />
          <TextButton onClick={changeEmail}>‹ Brug en anden e-mail</TextButton>
        </div>
      )}
    </>
  );
}
