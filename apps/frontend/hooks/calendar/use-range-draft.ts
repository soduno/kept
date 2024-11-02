"use client";

import { useReducer } from "react";
import { rangeBetween } from "@/lib/calendar/date-ranges";
import { formatInputDate, parseInputDate } from "@/lib/format/date";
import type { DateRange } from "@/types/calendar";

interface RangeDraft {
  range: DateRange;
  /** After the first click in the calendar, until the second picks the other end. */
  picking: boolean;
  fromText: string;
  toText: string;
}

type RangeDraftAction =
  | { type: "reset"; range: DateRange }
  | { type: "pick"; date: string }
  | { type: "typeFrom"; text: string }
  | { type: "typeTo"; text: string };

function drafted(range: DateRange, picking = false): RangeDraft {
  return {
    range,
    picking,
    fromText: formatInputDate(range.from),
    toText: formatInputDate(range.to),
  };
}

/** A typed date that isn't a date yet only changes the field; the range waits for a whole one. */
function typed(draft: RangeDraft, end: "from" | "to", text: string): RangeDraft {
  const date = parseInputDate(text);
  const texts = end === "from" ? { fromText: text } : { toText: text };
  if (!date) return { ...draft, ...texts };

  const other = end === "from" ? draft.range.to : draft.range.from;
  const range = rangeBetween(date, other);
  return { ...drafted(range), ...texts };
}

function reduce(draft: RangeDraft, action: RangeDraftAction): RangeDraft {
  switch (action.type) {
    case "reset":
      return drafted(action.range);
    case "pick":
      return draft.picking
        ? drafted(rangeBetween(draft.range.from, action.date))
        : drafted({ from: action.date, to: action.date }, true);
    case "typeFrom":
      return typed(draft, "from", action.text);
    case "typeTo":
      return typed(draft, "to", action.text);
  }
}

/** The range being chosen in the period picker, before it is shown. */
export function useRangeDraft(initial: DateRange) {
  const [draft, dispatch] = useReducer(reduce, initial, drafted);

  return {
    draft,
    reset: (range: DateRange) => dispatch({ type: "reset", range }),
    pick: (date: string) => dispatch({ type: "pick", date }),
    typeFrom: (text: string) => dispatch({ type: "typeFrom", text }),
    typeTo: (text: string) => dispatch({ type: "typeTo", text }),
  };
}
