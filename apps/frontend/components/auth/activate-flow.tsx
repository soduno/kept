"use client";

import { AuthHeading } from "@/components/auth/auth-heading";
import { FlowStepper } from "@/components/auth/flow-stepper";
import { TextButton } from "@/components/auth/text-button";
import { FormError } from "@/components/ui/form-error";
import { useActivate } from "@/hooks/auth/use-activate";

interface ActivateFlowProps {
  email: string | null;
  token: string | null;
}

export function ActivateFlow({ email, token }: ActivateFlowProps) {
  const { failed, steps, stepsLabel, failure, canResend, resent, resend, resendError } =
    useActivate(token, email);

  if (!failed) {
    return (
      <>
        <FlowStepper steps={steps} label={stepsLabel} />
        <div className="password_screen_step" aria-busy="true">
          <AuthHeading title="Aktiverer…">Et øjeblik, så åbner vi Kept for dig.</AuthHeading>
        </div>
      </>
    );
  }

  return (
    <>
      <FlowStepper steps={steps} label={stepsLabel} />
      <div className="password_screen_step">
        <AuthHeading title="Linket virker ikke">{failure}</AuthHeading>
        {canResend && (
          <p className="password_screen_note">
            Vi kan{" "}
            <TextButton inline onClick={resend}>
              sende et nyt link
            </TextButton>{" "}
            til <strong>{email}</strong>.
          </p>
        )}
        {resent && (
          <div className="password_screen_status" role="status">
            Nyt aktiveringslink sendt til {email}.
          </div>
        )}
        <FormError message={resendError} />
      </div>
    </>
  );
}
