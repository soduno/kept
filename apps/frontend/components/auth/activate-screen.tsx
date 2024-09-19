import { ActivateFlow } from "@/components/auth/activate-flow";
import { ActivationScreen } from "@/components/auth/activation-screen";

interface ActivateScreenProps {
  email: string | null;
  token: string | null;
}

export function ActivateScreen({ email, token }: ActivateScreenProps) {
  return (
    <ActivationScreen>
      <ActivateFlow email={email} token={token} />
    </ActivationScreen>
  );
}
