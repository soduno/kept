"use client";

import { AuthHeading } from "@/components/auth/auth-heading";
import { FlowStepper } from "@/components/auth/flow-stepper";
import { TextButton } from "@/components/auth/text-button";
import { FormError } from "@/components/ui/form-error";
import { Icon } from "@/components/ui/icon";
import { useCheckEmail } from "@/hooks/auth/use-check-email";
import "@/scss/components/auth/check-email-flow.scss";

export function CheckEmailFlow({ email }: { email: string }) {
  const { steps, stepsLabel, resent, resend, error } = useCheckEmail(email);

  return (
    <>
      <FlowStepper steps={steps} label={stepsLabel} />
      <div className="password_screen_step">
        <AuthHeading title="Tjek din mail" relaxed>
          Vi har sendt et aktiveringslink til <strong>{email}</strong>. Klik på linket i mailen for
          at aktivere din konto.
        </AuthHeading>
        <div className="check_email_flow_notice">
          <span className="check_email_flow_notice_icon">
            <Icon name="clock" size="step" />
          </span>
          <span>Linket virker i 24 timer. Indtil da kan du ikke logge ind.</span>
        </div>
        <p className="password_screen_note">
          Ingen mail? Tjek spam, eller{" "}
          <TextButton inline onClick={resend}>
            send igen
          </TextButton>
          .
        </p>
        {resent && (
          <div className="password_screen_status" role="status">
            Nyt aktiveringslink sendt til {email}.
          </div>
        )}
        <FormError message={error} />
      </div>
    </>
  );
}
