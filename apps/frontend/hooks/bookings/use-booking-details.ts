"use client";

import { useState } from "react";
import { DEFAULT_PARTICIPANTS } from "@/constants/bookings/bookings.constants";

interface BookingDetails {
  /** What is typed in the customer field: a "name · e-mail" label from the list, or a search. */
  customerText: string;
  participants: number;
  internalNote: string;
  sendConfirmation: boolean;
}

const INITIAL_DETAILS: BookingDetails = {
  customerText: "",
  participants: DEFAULT_PARTICIPANTS,
  internalNote: "",
  sendConfirmation: true,
};

/** The booking's customer, head count, note and whether the customer gets a confirmation. */
export function useBookingDetails() {
  const [details, setDetails] = useState(INITIAL_DETAILS);

  return {
    details,
    setCustomerText: (customerText: string) =>
      setDetails((current) => ({ ...current, customerText })),
    setParticipants: (participants: number) =>
      setDetails((current) => ({ ...current, participants: Math.max(1, participants || 1) })),
    setInternalNote: (internalNote: string) =>
      setDetails((current) => ({ ...current, internalNote })),
    setSendConfirmation: (sendConfirmation: boolean) =>
      setDetails((current) => ({ ...current, sendConfirmation })),
  };
}
