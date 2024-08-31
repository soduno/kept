"use client";

import type { InvoiceBookingDto, InvoiceLineInput } from "@kept/contracts";
import { useReducer } from "react";
import { draftLine } from "@/lib/invoices/draft-lines";
import type { DraftLine, DraftLineField } from "@/types/invoices";

interface InvoiceLinesState {
  pickedBookingIds: string[];
  lines: DraftLine[];
  nextKey: number;
}

type InvoiceLinesAction =
  | { type: "reset" }
  | { type: "toggleBooking"; booking: InvoiceBookingDto }
  | { type: "add"; line: InvoiceLineInput }
  | { type: "edit"; key: string; field: DraftLineField; value: string }
  | { type: "remove"; key: string };

const EMPTY: InvoiceLinesState = { pickedBookingIds: [], lines: [], nextKey: 0 };

function linesReducer(state: InvoiceLinesState, action: InvoiceLinesAction): InvoiceLinesState {
  switch (action.type) {
    case "reset":
      return EMPTY;
    case "toggleBooking": {
      const { booking } = action;
      if (state.pickedBookingIds.includes(booking.id)) {
        return {
          ...state,
          pickedBookingIds: state.pickedBookingIds.filter((id) => id !== booking.id),
          lines: state.lines.filter((line) => line.bookingId !== booking.id),
        };
      }
      return {
        pickedBookingIds: [...state.pickedBookingIds, booking.id],
        lines: [
          ...state.lines,
          ...booking.lines.map((line, index) => draftLine(`line-${state.nextKey + index}`, line)),
        ],
        nextKey: state.nextKey + booking.lines.length,
      };
    }
    case "add":
      return {
        ...state,
        lines: [...state.lines, draftLine(`line-${state.nextKey}`, action.line)],
        nextKey: state.nextKey + 1,
      };
    case "edit":
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.key === action.key ? { ...line, [action.field]: action.value } : line,
        ),
      };
    case "remove":
      return { ...state, lines: state.lines.filter((line) => line.key !== action.key) };
  }
}

/** The invoice's lines as typed, and which of the customer's bookings they came from. */
export function useInvoiceLines() {
  const [state, dispatch] = useReducer(linesReducer, EMPTY);

  return {
    pickedBookingIds: state.pickedBookingIds,
    lines: state.lines,
    reset: () => dispatch({ type: "reset" }),
    toggleBooking: (booking: InvoiceBookingDto) => dispatch({ type: "toggleBooking", booking }),
    addLine: (line: InvoiceLineInput) => dispatch({ type: "add", line }),
    editLine: (key: string, field: DraftLineField, value: string) =>
      dispatch({ type: "edit", key, field, value }),
    removeLine: (key: string) => dispatch({ type: "remove", key }),
  };
}
