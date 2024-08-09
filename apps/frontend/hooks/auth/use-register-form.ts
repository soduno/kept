"use client";

import { type FormEvent, useState } from "react";
import { PASSWORD_MIN_LENGTH } from "@/constants/auth/auth.constants";
import { useRegister } from "@/hooks/auth/use-register";
import { useRentalKinds } from "@/hooks/auth/use-rental-kinds";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { passwordStrength } from "@/lib/auth/password-strength";
import { formText } from "@/lib/forms/form-text";

export function useRegisterForm() {
  const { resourceTypeNames, ...rentalKinds } = useRentalKinds();
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const registerMutation = useRegister();
  const busy = registerMutation.isPending || registerMutation.isSuccess;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!termsAccepted) return;

    const form = new FormData(event.currentTarget);
    registerMutation.mutate({
      firstName: formText(form, "firstName"),
      lastName: formText(form, "lastName"),
      email: formText(form, "email"),
      organizationName: formText(form, "organizationName"),
      cvr: formText(form, "cvr"),
      password,
      resourceTypeNames,
      termsAccepted,
    });
  }

  return {
    ...rentalKinds,
    password,
    setPassword,
    strength: passwordStrength(password),
    termsAccepted,
    setTermsAccepted,
    canSubmit: termsAccepted && password.length >= PASSWORD_MIN_LENGTH,
    busy,
    submitLabel: busy ? "Opretter konto…" : "Opret konto",
    error: registerMutation.error && apiErrorMessage(registerMutation.error),
    submit,
  };
}
