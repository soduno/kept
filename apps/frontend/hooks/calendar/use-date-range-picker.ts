"use client";

import { BOOKING_PERIOD_DAYS_MAX } from "@kept/contracts";
import type { ChangeEvent } from "react";
import { useCalendarMonth } from "@/hooks/calendar/use-calendar-month";
import { usePopover } from "@/hooks/calendar/use-popover";
import { useRangeDraft } from "@/hooks/calendar/use-range-draft";
import { rangeLength } from "@/lib/calendar/date-ranges";
import { periodShortcuts } from "@/lib/calendar/period-shortcuts";
import { formatPeriodLabel } from "@/lib/format/date";
import type { DateRange } from "@/types/calendar";

interface DateRangePickerOptions {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

/**
 * A period button that opens two months, shortcuts and date fields. The choice is a draft
 * until "Vis periode".
 */
export function useDateRangePicker({ value, onChange }: DateRangePickerOptions) {
  const popover = usePopover();
  const { draft, reset, pick, typeFrom, typeTo } = useRangeDraft(value);
  const calendar = useCalendarMonth(popover.open, draft.range, 2);
  const today = calendar.today;
  const days = rangeLength(draft.range);
  const tooLong = days > BOOKING_PERIOD_DAYS_MAX;

  function toggle() {
    if (!popover.open) {
      reset(value);
      calendar.showDate(value.from);
    }
    popover.setOpen(!popover.open);
  }

  function choose(range: DateRange) {
    reset(range);
    calendar.showDate(range.from);
  }

  function apply() {
    onChange(draft.range);
    popover.close();
  }

  return {
    ...popover,
    calendar,
    valueLabel: formatPeriodLabel(value.from, value.to, today),
    shortcuts: periodShortcuts(today).map((shortcut) => ({
      label: shortcut.label,
      selected: shortcut.range.from === draft.range.from && shortcut.range.to === draft.range.to,
      choose: () => choose(shortcut.range),
    })),
    fromText: draft.fromText,
    toText: draft.toText,
    changeFrom: (event: ChangeEvent<HTMLInputElement>) => typeFrom(event.target.value),
    changeTo: (event: ChangeEvent<HTMLInputElement>) => typeTo(event.target.value),
    toggle,
    pick,
    summary: tooLong
      ? `${days} dage valgt. Vælg højst ${BOOKING_PERIOD_DAYS_MAX}.`
      : `${days} ${days === 1 ? "dag" : "dage"} valgt`,
    tooLong,
    apply,
  };
}
