import { PasswordScreen } from "@/components/auth/password-screen";
import { ResetPasswordFlow } from "@/components/auth/reset-password-flow";

interface ResetPasswordScreenProps {
  email: string | null;
  token: string | null;
}

export function ResetPasswordScreen({ email, token }: ResetPasswordScreenProps) {
  return (
    <PasswordScreen>
      <ResetPasswordFlow email={email} token={token} />
    </PasswordScreen>
  );
}
