"use client";

import type { MeDto } from "@kept/contracts";
import { type FormEvent, useState } from "react";
import {
  DEFAULT_TIME_ZONE,
  LANGUAGE_OPTIONS,
  SAVED,
  SETTINGS_FORM_ID,
  TIME_ZONE_OPTIONS,
  WEEK_START_OPTIONS,
} from "@/constants/settings/settings.constants";
import { useUpdateProfile } from "@/hooks/settings/use-update-profile";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import type { ProfileFormValues } from "@/types/settings";

function formValues(me: MeDto): ProfileFormValues {
  return {
    firstName: me.firstName,
    lastName: me.lastName,
    phone: me.phone ?? "",
    locale: me.locale,
    timeZone:
      TIME_ZONE_OPTIONS.find((option) => option.value === me.timeZone)?.value ?? DEFAULT_TIME_ZONE,
    weekStartsOn: me.weekStartsOn,
  };
}

export function useSettingsProfileForm(me: MeDto) {
  const [values, setValues] = useState(() => formValues(me));
  const update = useUpdateProfile();

  function change(field: "firstName" | "lastName" | "phone", value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function chooseLocale(value: string) {
    const locale = LANGUAGE_OPTIONS.find((option) => option.value === value);
    if (locale) setValues((current) => ({ ...current, locale: locale.value }));
  }

  function chooseTimeZone(value: string) {
    const zone = TIME_ZONE_OPTIONS.find((option) => option.value === value);
    if (zone) setValues((current) => ({ ...current, timeZone: zone.value }));
  }

  function chooseWeekStart(value: string) {
    const day = WEEK_START_OPTIONS.find((option) => option.value === value);
    if (day) setValues((current) => ({ ...current, weekStartsOn: day.value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    update.mutate(values);
  }

  return {
    formId: SETTINGS_FORM_ID,
    values,
    email: me.email,
    initials: `${me.firstName.charAt(0)}${me.lastName.charAt(0)}`.toUpperCase(),
    languages: LANGUAGE_OPTIONS,
    timeZones: TIME_ZONE_OPTIONS,
    weekStarts: WEEK_START_OPTIONS,
    change,
    chooseLocale,
    chooseTimeZone,
    chooseWeekStart,
    submit,
    error: update.error && apiErrorMessage(update.error),
    saved: update.isSuccess ? SAVED : null,
  };
}
