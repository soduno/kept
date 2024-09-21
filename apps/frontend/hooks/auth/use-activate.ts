"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ACTIVATION_STEPS } from "@/constants/auth/auth.constants";
import { useActivateAccount } from "@/hooks/auth/use-activate-account";
import { useResendActivation } from "@/hooks/auth/use-resend-activation";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { flowSteps, flowStepsLabel } from "@/lib/auth/flow-steps";

const STEP = 3;
const MISSING_ACTIVATION_LINK = "Åbn linket fra mailen for at aktivere din konto.";

/** `token` and `email` come from the link in the activation mail. */
export function useActivate(token: string | null, email: string | null) {
  const [resent, setResent] = useState(false);
  const activation = useActivateAccount();
  const resendRequest = useResendActivation();
  // A token works once, so a second run of the effect in development must not send it again.
  const sent = useRef(false);

  const activateOnce = useEffectEvent(() => {
    if (!token || sent.current) return;
    sent.current = true;
    activation.mutate({ token });
  });

  useEffect(() => {
    activateOnce();
  }, []);

  function resend() {
    if (!email) return;
    setResent(false);
    resendRequest.mutate({ email }, { onSuccess: () => setResent(true) });
  }

  const failed = !token || activation.isError;
  const failure = activation.error ? apiErrorMessage(activation.error) : MISSING_ACTIVATION_LINK;

  return {
    failed,
    steps: flowSteps(ACTIVATION_STEPS, STEP),
    stepsLabel: flowStepsLabel(ACTIVATION_STEPS, STEP),
    failure,
    canResend: email !== null,
    resent,
    resend,
    resendError: resendRequest.error && apiErrorMessage(resendRequest.error),
  };
}
