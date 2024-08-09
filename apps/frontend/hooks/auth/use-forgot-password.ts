"use client";

import { type FormEvent, useState } from "react";
import { PASSWORD_RESET_STEPS } from "@/constants/auth/auth.constants";
import { useRequestPasswordReset } from "@/hooks/auth/use-request-password-reset";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { flowSteps, flowStepsLabel } from "@/lib/auth/flow-steps";

export function useForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [resent, setResent] = useState(false);
  const resetRequest = useRequestPasswordReset();
  const step = sent ? 2 : 1;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetRequest.mutate({ email }, { onSuccess: () => setSent(true) });
  }

  function resend() {
    setResent(false);
    resetRequest.mutate({ email }, { onSuccess: () => setResent(true) });
  }

  function changeEmail() {
    resetRequest.reset();
    setSent(false);
    setResent(false);
  }

  return {
    step,
    steps: flowSteps(PASSWORD_RESET_STEPS, step),
    stepsLabel: flowStepsLabel(PASSWORD_RESET_STEPS, step),
    email,
    setEmail,
    resetHref: `/reset-password?${new URLSearchParams({ email })}`,
    busy: resetRequest.isPending,
    submitLabel: resetRequest.isPending ? "Sender…" : "Send link",
    error: resetRequest.error && apiErrorMessage(resetRequest.error),
    resent,
    resend,
    changeEmail,
    submit,
  };
}
