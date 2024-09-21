"use client";

import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { AuthHeroIcon } from "@/components/auth/auth-hero-icon";
import { PasswordResetSteps } from "@/components/auth/password-reset-steps";
import { TextButton } from "@/components/auth/text-button";
import { FormError } from "@/components/ui/form-error";
import { Icon } from "@/components/ui/icon";
import { GMAIL_URL, OUTLOOK_URL, REGISTER_HREF } from "@/constants/auth/auth.constants";
import { useCheckEmail } from "@/hooks/auth/use-check-email";
import "@/scss/components/auth/check-email-flow.scss";

export function CheckEmailFlow({ email }: { email: string }) {
  const { steps, stepsLabel, resent, resend, error } = useCheckEmail(email);

  return (
    <>
      <AuthHeroIcon name="mail" />
      <PasswordResetSteps steps={steps} label={stepsLabel} />
      <div className="password_screen_step">
        <AuthHeading title="Tjek din mail" relaxed>
          Vi har sendt et aktiveringslink til <strong>{email}</strong>. Klik på linket i mailen for
          at aktivere din konto.
        </AuthHeading>
        <div className="check_email_flow_apps">
          <a className="check_email_flow_app" href={GMAIL_URL} target="_blank" rel="noopener">
            <span className="check_email_flow_app_dot" data-provider="gmail" aria-hidden="true" />
            Åbn Gmail
          </a>
          <a className="check_email_flow_app" href={OUTLOOK_URL} target="_blank" rel="noopener">
            <span className="check_email_flow_app_dot" data-provider="outlook" aria-hidden="true" />
            Åbn Outlook
          </a>
        </div>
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
        <Link className="check_email_flow_back" href={REGISTER_HREF}>
          ‹ Forkert e-mail? Ret den
        </Link>
      </div>
    </>
  );
}
