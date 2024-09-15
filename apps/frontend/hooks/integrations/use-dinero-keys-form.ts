"use client";

import type { ConnectDineroBody } from "@kept/contracts";
import { type FormEvent, useState } from "react";
import { EMPTY_DINERO_KEYS } from "@/constants/integrations/integrations.constants";
import { useConnectDinero } from "@/hooks/integrations/use-connect-dinero";
import { apiErrorMessage } from "@/lib/api/api-error-message";

/** Dinero's "personlig integration": the company's own keys, tried by the API before they're kept. */
export function useDineroKeysForm() {
  const [keys, setKeys] = useState(EMPTY_DINERO_KEYS);
  const connect = useConnectDinero();

  function change(field: keyof ConnectDineroBody, value: string) {
    setKeys((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    connect.mutate(keys);
  }

  return {
    keys,
    change,
    submit,
    busy: connect.isPending,
    submitLabel: connect.isPending ? "Tester…" : "Test og aktiver",
    error: connect.error && apiErrorMessage(connect.error),
  };
}
