"use client";

import { type FormEvent, useState } from "react";
import {
  EMPTY_PASSWORD_FORM,
  PASSWORD_CHANGED,
  PASSWORDS_DIFFER,
  SETTINGS_FORM_ID,
} from "@/constants/settings/settings.constants";
import { useChangePassword } from "@/hooks/settings/use-change-password";
import { useEndSession } from "@/hooks/settings/use-end-session";
import { useSessions } from "@/hooks/settings/use-sessions";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { formatShortDateTime } from "@/lib/format/date-time";
import { SETTINGS } from "@/lib/settings/test-data";
import type { PasswordFormValues } from "@/types/settings";

export function useSettingsSecurity() {
  const [password, setPassword] = useState(EMPTY_PASSWORD_FORM);
  const [differ, setDiffer] = useState(false);
  const changePassword = useChangePassword();
  const sessions = useSessions();
  const endSession = useEndSession();

  function change(field: keyof PasswordFormValues, value: string) {
    setPassword((current) => ({ ...current, [field]: value }));
    setDiffer(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.newPassword !== password.repeatPassword) {
      setDiffer(true);
      return;
    }
    changePassword.mutate(
      { currentPassword: password.currentPassword, newPassword: password.newPassword },
      { onSuccess: () => setPassword(EMPTY_PASSWORD_FORM) },
    );
  }

  return {
    formId: SETTINGS_FORM_ID,
    password,
    change,
    submit,
    error: differ
      ? PASSWORDS_DIFFER
      : changePassword.error && apiErrorMessage(changePassword.error),
    saved: changePassword.isSuccess ? PASSWORD_CHANGED : null,
    twoFactor: SETTINGS.twoFactor,
    sessions: (sessions.data ?? []).map((session) => ({
      id: session.id,
      device: session.device ?? "Ukendt enhed",
      lastActive: `Sidst aktiv ${formatShortDateTime(session.lastActiveAt)}`,
      current: session.current,
    })),
    endSession: (sessionId: string) => endSession.mutate(sessionId),
  };
}
