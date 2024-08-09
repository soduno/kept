"use client";

import { type FormEvent, useState } from "react";
import {
  MISSING_RESET_LINK,
  PASSWORD_MIN_LENGTH,
  PASSWORD_RESET_STEPS,
} from "@/constants/auth/auth.constants";
import { useConfirmPasswordReset } from "@/hooks/auth/use-confirm-password-reset";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { flowSteps, flowStepsLabel } from "@/lib/auth/flow-steps";
import type { PasswordRequirement } from "@/types/auth";

/** `token` comes from the link in the mail; without it the form can't be sent. */
export function useResetPassword(token: string | null) {
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const confirmReset = useConfirmPasswordReset();
  const saved = confirmReset.isSuccess;
  const step = saved ? 4 : 3;

  const requirements: PasswordRequirement[] = [
    { label: "Mindst 8 tegn", met: password.length >= PASSWORD_MIN_LENGTH },
    { label: "Indeholder et tal", met: /\d/.test(password) },
    { label: "De to adgangskoder er ens", met: password !== "" && password === repeated },
  ];
  const requestError = confirmReset.error && apiErrorMessage(confirmReset.error);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    confirmReset.mutate({ token, password });
  }

  return {
    saved,
    steps: flowSteps(PASSWORD_RESET_STEPS, step),
    stepsLabel: flowStepsLabel(PASSWORD_RESET_STEPS, step),
    password,
    setPassword,
    repeated,
    setRepeated,
    requirements,
    canSubmit: token !== null && requirements.every((requirement) => requirement.met),
    busy: confirmReset.isPending,
    submitLabel: confirmReset.isPending ? "Gemmer…" : "Gem adgangskode",
    error: token ? requestError : MISSING_RESET_LINK,
    submit,
  };
}
