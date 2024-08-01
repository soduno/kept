import { ForgotPasswordFlow } from "@/components/auth/forgot-password-flow";
import { PasswordScreen } from "@/components/auth/password-screen";

export function ForgotPasswordScreen() {
  return (
    <PasswordScreen>
      <ForgotPasswordFlow />
    </PasswordScreen>
  );
}
