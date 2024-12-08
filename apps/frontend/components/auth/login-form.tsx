"use client";

import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Checkbox } from "@/components/auth/checkbox";
import { PrimaryButton } from "@/components/auth/primary-button";
import { TextButton } from "@/components/auth/text-button";
import { TextField } from "@/components/auth/text-field";
import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { useLoginForm } from "@/hooks/auth/use-login-form";
import "@/scss/components/auth/login-form.scss";

export function LoginForm() {
  const {
    submit,
    busy,
    submitLabel,
    error,
    canResendActivation,
    activationResent,
    email,
    resendActivation,
    showDemo,
    startDemo,
    demoBusy,
    demoLabel,
  } = useLoginForm();

  return (
    <form className="login_form" onSubmit={submit}>
      <AuthHeading title="Log ind">Velkommen tilbage. Dine bookinger venter.</AuthHeading>
      <TextField
        id="login-email"
        name="email"
        label="E-mail"
        type="email"
        placeholder="navn@firma.dk"
        autoComplete="email"
      />
      <TextField
        id="login-password"
        name="password"
        label="Adgangskode"
        labelAction={<Link href="/forgot-password">Glemt adgangskode?</Link>}
        type="password"
        placeholder="••••••••"
        autoComplete="current-password"
      />
      <Checkbox name="remember">Husk mig på denne enhed</Checkbox>
      <FormError message={error} />
      {canResendActivation && (
        <TextButton onClick={resendActivation}>Send aktiveringslink igen</TextButton>
      )}
      {activationResent && (
        <div className="login_form_status" role="status">
          Nyt aktiveringslink sendt til {email}.
        </div>
      )}
      <PrimaryButton type="submit" busy={busy}>
        {submitLabel}
      </PrimaryButton>
      {showDemo && (
        <div className="login_form_demo">
          <ActionButton tone="quiet" onClick={startDemo} busy={demoBusy}>
            {demoLabel}
          </ActionButton>
          <span className="login_form_demo_hint">
            Du får din egen kopi med eksempeldata. Den slettes efter 2 timer.
          </span>
        </div>
      )}
    </form>
  );
}
