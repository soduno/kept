"use client";

import { type FormEvent, useState } from "react";
import { useLogin } from "@/hooks/auth/use-login";
import { useResendActivation } from "@/hooks/auth/use-resend-activation";
import { useSignedInRedirect } from "@/hooks/auth/use-signed-in-redirect";
import { ApiError } from "@/lib/api/api-error";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { formText } from "@/lib/forms/form-text";

const ACCOUNT_NOT_ACTIVATED = "account_not_activated";

export function useLoginForm() {
  useSignedInRedirect();
  const loginMutation = useLogin();
  const resendRequest = useResendActivation();
  const [activationResent, setActivationResent] = useState(false);
  const busy = loginMutation.isPending || loginMutation.isSuccess;
  const email = loginMutation.variables?.email;
  const notActivated =
    loginMutation.error instanceof ApiError && loginMutation.error.code === ACCOUNT_NOT_ACTIVATED;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActivationResent(false);
    const form = new FormData(event.currentTarget);
    loginMutation.mutate({
      email: formText(form, "email"),
      password: formText(form, "password"),
      remember: form.has("remember"),
    });
  }

  function resendActivation() {
    if (!email) return;
    resendRequest.mutate({ email }, { onSuccess: () => setActivationResent(true) });
  }

  return {
    submit,
    busy,
    submitLabel: busy ? "Logger ind…" : "Log ind",
    error: loginMutation.error && apiErrorMessage(loginMutation.error),
    canResendActivation: notActivated && !activationResent,
    activationResent: notActivated && activationResent,
    email,
    resendActivation,
  };
}
