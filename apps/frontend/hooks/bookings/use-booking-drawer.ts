"use client";

import { type MouseEvent, useEffect, useRef } from "react";
import { useBookingDetail } from "@/hooks/bookings/use-booking-detail";
import { useCancelBooking } from "@/hooks/bookings/use-cancel-booking";
import { useReturnBooking } from "@/hooks/bookings/use-return-booking";
import { bookingDetailView } from "@/lib/bookings/booking-detail-view";

/** The booking's details in a modal dialog on the right; Esc and a click beside it close it. */
export function useBookingDrawer(bookingId: string) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { data, isPending, dataUpdatedAt } = useBookingDetail(bookingId);
  const cancelBooking = useCancelBooking();
  const returnBooking = useReturnBooking();

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  function close() {
    dialogRef.current?.close();
  }

  /** The dialog fills only the drawer, so a click on the dialog itself landed on the backdrop. */
  function closeFromBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) close();
  }

  function cancel() {
    cancelBooking.mutate(bookingId);
    close();
  }

  return {
    dialogRef,
    loading: isPending,
    booking: data && bookingDetailView(data, dataUpdatedAt),
    close,
    closeFromBackdrop,
    cancel,
    registerReturn: () => returnBooking.mutate(bookingId),
    returning: returnBooking.isPending,
  };
}
