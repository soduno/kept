import type {
  ActivateAccountBody,
  ChangePasswordBody,
  LoginBody,
  MeDto,
  RegisterBody,
  RequestPasswordResetBody,
  ResendActivationBody,
  ResetPasswordBody,
  SessionDto,
  SessionInfoDto,
  UpdateProfileBody,
} from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function login(client: ApiClient, body: LoginBody): Promise<SessionDto> {
  return client.post("/auth/login", body);
}

export function startDemo(client: ApiClient): Promise<SessionDto> {
  return client.post("/auth/demo");
}

export function register(client: ApiClient, body: RegisterBody): Promise<void> {
  return client.send("POST", "/auth/register", body);
}

export function activateAccount(client: ApiClient, body: ActivateAccountBody): Promise<SessionDto> {
  return client.post("/auth/activate", body);
}

export function resendActivation(client: ApiClient, body: ResendActivationBody): Promise<void> {
  return client.send("POST", "/auth/activation/resend", body);
}

export function requestPasswordReset(
  client: ApiClient,
  body: RequestPasswordResetBody,
): Promise<void> {
  return client.send("POST", "/auth/password-reset", body);
}

export function confirmPasswordReset(client: ApiClient, body: ResetPasswordBody): Promise<void> {
  return client.send("POST", "/auth/password-reset/confirm", body);
}

export function fetchMe(client: ApiClient): Promise<MeDto> {
  return client.get("/auth/me");
}

export function logout(client: ApiClient): Promise<void> {
  return client.send("POST", "/auth/logout");
}

export function updateProfile(client: ApiClient, body: UpdateProfileBody): Promise<MeDto> {
  return client.patch("/auth/me", body);
}

export function changePassword(client: ApiClient, body: ChangePasswordBody): Promise<void> {
  return client.send("PUT", "/auth/password", body);
}

export function fetchSessions(client: ApiClient): Promise<SessionInfoDto[]> {
  return client.get("/auth/sessions");
}

export function endSession(client: ApiClient, sessionId: string): Promise<void> {
  return client.send("DELETE", `/auth/sessions/${sessionId}`);
}
