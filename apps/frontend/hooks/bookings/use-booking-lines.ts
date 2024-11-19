"use client";

import { useReducer } from "react";
import type { BookingWindow, NewBookingLine } from "@/types/bookings";

interface LinesState {
  nextKey: number;
  lines: NewBookingLine[];
}

type LinesAction =
  | { type: "add"; productId: string; window: BookingWindow }
  | { type: "remove"; key: number }
  | { type: "quantity"; key: number; quantity: number }
  | { type: "window"; key: number; change: Partial<BookingWindow> }
  | { type: "move"; key: number; window: BookingWindow }
  | { type: "product"; key: number; productId: string }
  | { type: "spread"; window: BookingWindow };

function changeLine(
  state: LinesState,
  key: number,
  change: (line: NewBookingLine) => NewBookingLine,
): LinesState {
  return {
    ...state,
    lines: state.lines.map((line) => (line.key === key ? change(line) : line)),
  };
}

function linesReducer(state: LinesState, action: LinesAction): LinesState {
  switch (action.type) {
    case "add":
      return {
        nextKey: state.nextKey + 1,
        lines: [
          ...state.lines,
          { key: state.nextKey, productId: action.productId, quantity: 1, window: action.window },
        ],
      };
    case "remove":
      return { ...state, lines: state.lines.filter((line) => line.key !== action.key) };
    case "quantity":
      return changeLine(state, action.key, (line) => ({ ...line, quantity: action.quantity }));
    case "window":
      return changeLine(state, action.key, (line) => ({
        ...line,
        window: { ...line.window, ...action.change },
      }));
    case "move":
      return changeLine(state, action.key, (line) => ({ ...line, window: action.window }));
    case "product":
      return changeLine(state, action.key, (line) => ({ ...line, productId: action.productId }));
    case "spread":
      return {
        ...state,
        lines: state.lines.map((line) => ({ ...line, window: action.window })),
      };
  }
}

const INITIAL_LINES: LinesState = { nextKey: 1, lines: [] };

/** The new booking's products, each with a quantity and its own period. */
export function useBookingLines() {
  const [state, dispatch] = useReducer(linesReducer, INITIAL_LINES);

  return {
    lines: state.lines,
    addLine: (productId: string, window: BookingWindow) =>
      dispatch({ type: "add", productId, window }),
    removeLine: (key: number) => dispatch({ type: "remove", key }),
    setQuantity: (key: number, quantity: number) => dispatch({ type: "quantity", key, quantity }),
    changeLineWindow: (key: number, change: Partial<BookingWindow>) =>
      dispatch({ type: "window", key, change }),
    moveLineWindow: (key: number, window: BookingWindow) => dispatch({ type: "move", key, window }),
    replaceProduct: (key: number, productId: string) =>
      dispatch({ type: "product", key, productId }),
    spreadWindow: (window: BookingWindow) => dispatch({ type: "spread", window }),
  };
}
