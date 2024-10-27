"use client";

import { ACTIVATION_STEPS } from "@/constants/auth/auth.constants";
import { useSession } from "@/hooks/auth/use-session";
import { useSessionGate } from "@/hooks/auth/use-session-gate";
import { flowSteps, flowStepsLabel } from "@/lib/auth/flow-steps";

const STEP = 3;

/** The activated user's welcome; without a session the visitor goes to the login page. */
export function useWelcome() {
  const { ready } = useSessionGate();
  const { data: user } = useSession((me) => ({ firstName: me.firstName, email: me.email }));

  return {
    ready,
    firstName: user?.firstName ?? "",
    email: user?.email ?? "",
    steps: flowSteps(ACTIVATION_STEPS, STEP),
    stepsLabel: flowStepsLabel(ACTIVATION_STEPS, STEP),
  };
}
