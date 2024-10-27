"use client";

import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { AuthLayout } from "@/components/auth/auth-layout";
import { FlowStepper } from "@/components/auth/flow-stepper";
import { PrimaryButton } from "@/components/auth/primary-button";
import { WelcomePanel } from "@/components/auth/welcome-panel";
import { WelcomeTasks } from "@/components/auth/welcome-tasks";
import { BOOKINGS_HREF } from "@/constants/navigation/navigation.constants";
import { useWelcome } from "@/hooks/auth/use-welcome";
import "@/scss/components/auth/password-screen.scss";
import "@/scss/components/auth/welcome-screen.scss";

export function WelcomeScreen() {
  const { ready, firstName, email, steps, stepsLabel } = useWelcome();

  if (!ready) return null;

  return (
    <AuthLayout variant="password" footer={`Logget ind som ${email}`} panel={<WelcomePanel />}>
      <div className="password_screen">
        <FlowStepper steps={steps} label={stepsLabel} />
        <div className="password_screen_step">
          <AuthHeading title={`Velkommen, ${firstName}`} relaxed>
            Din konto er aktiveret. Kom hurtigt i gang med tre trin. Du kan altid springe over og
            gøre det senere.
          </AuthHeading>
          <WelcomeTasks />
          <PrimaryButton href={BOOKINGS_HREF}>Gå til oversigten</PrimaryButton>
          <Link className="welcome_screen_skip" href={BOOKINGS_HREF}>
            Spring over for nu
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
