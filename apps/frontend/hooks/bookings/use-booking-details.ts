"use client";

import { useState } from "react";

/** The booking's internal note and whether the customer gets a confirmation. */
export function useBookingDetails() {
  const [internalNote, setInternalNote] = useState("");
  const [sendConfirmation, setSendConfirmation] = useState(true);

  return { internalNote, setInternalNote, sendConfirmation, setSendConfirmation };
}
