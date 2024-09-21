"use client";

import { useState } from "react";
import { ACTIVATION_STEPS } from "@/constants/auth/auth.constants";
import { useResendActivation } from "@/hooks/auth/use-resend-activation";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { flowSteps, flowStepsLabel } from "@/lib/auth/flow-steps";

const STEP = 2;

/** `email` is the address the account was just created with. */
export function useCheckEmail(email: string) {
  const [resent, setResent] = useState(false);
  const resendRequest = useResendActivation();

  function resend() {
    setResent(false);
    resendRequest.mutate({ email }, { onSuccess: () => setResent(true) });
  }

  return {
    steps: flowSteps(ACTIVATION_STEPS, STEP),
    stepsLabel: flowStepsLabel(ACTIVATION_STEPS, STEP),
    resent,
    resend,
    error: resendRequest.error && apiErrorMessage(resendRequest.error),
  };
}
