import { ActivationScreen } from "@/components/auth/activation-screen";
import { CheckEmailFlow } from "@/components/auth/check-email-flow";

export function CheckEmailScreen({ email }: { email: string }) {
  return (
    <ActivationScreen>
      <CheckEmailFlow email={email} />
    </ActivationScreen>
  );
}
