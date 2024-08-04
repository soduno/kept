"use client";

import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Checkbox } from "@/components/auth/checkbox";
import { PasswordMeter } from "@/components/auth/password-meter";
import { PrimaryButton } from "@/components/auth/primary-button";
import { RentalKindPicker } from "@/components/auth/rental-kind-picker";
import { TextField } from "@/components/auth/text-field";
import { FormError } from "@/components/ui/form-error";
import { useRegisterForm } from "@/hooks/auth/use-register-form";
import "@/scss/components/auth/register-form.scss";

export function RegisterForm() {
  const {
    chips,
    toggle,
    showOtherKind,
    otherKind,
    setOtherKind,
    password,
    setPassword,
    strength,
    termsAccepted,
    setTermsAccepted,
    canSubmit,
    busy,
    submitLabel,
    error,
    submit,
  } = useRegisterForm();

  return (
    <form className="register_form" onSubmit={submit}>
      <AuthHeading title="Opret en konto">
        Kom i gang med at styre bookinger og fakturaer.
      </AuthHeading>
      <div className="register_form_pair">
        <TextField
          id="register-first-name"
          name="firstName"
          label="Fornavn"
          autoComplete="given-name"
        />
        <TextField
          id="register-last-name"
          name="lastName"
          label="Efternavn"
          autoComplete="family-name"
        />
      </div>
      <TextField
        id="register-email"
        name="email"
        label="Arbejdsmail"
        type="email"
        placeholder="navn@firma.dk"
        autoComplete="email"
      />
      <div className="register_form_pair">
        <TextField
          id="register-organization"
          name="organizationName"
          label="Firmanavn"
          autoComplete="organization"
        />
        <TextField
          id="register-cvr"
          name="cvr"
          label="CVR-nummer"
          optional
          inputMode="numeric"
          placeholder="12345678"
          maxLength={8}
        />
      </div>
      <fieldset className="register_form_kinds">
        <legend className="register_form_legend">Hvad udlejer du?</legend>
        <RentalKindPicker chips={chips} onToggle={toggle} />
        {showOtherKind && (
          <div className="register_form_other">
            <TextField
              id="register-other-kind"
              name="otherKind"
              label="Hvad udlejer du ellers?"
              placeholder="Fx telte, kostumer, cykler eller musikudstyr"
              hint="Vi opretter en ressourcetype til det, som du kan tilpasse bagefter."
              value={otherKind}
              onChange={setOtherKind}
            />
          </div>
        )}
      </fieldset>
      <TextField
        id="register-password"
        name="password"
        label="Adgangskode"
        type="password"
        placeholder="Mindst 8 tegn"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
      >
        <PasswordMeter strength={strength} />
      </TextField>
      <Checkbox name="terms" align="start" checked={termsAccepted} onChange={setTermsAccepted}>
        Jeg accepterer <Link href="/terms">vilkårene</Link> og{" "}
        <Link href="/privacy">privatlivspolitikken</Link>
      </Checkbox>
      <FormError message={error} />
      <PrimaryButton type="submit" disabled={!canSubmit} busy={busy}>
        {submitLabel}
      </PrimaryButton>
    </form>
  );
}
