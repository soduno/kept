"use client";

import { useCalendarMonth } from "@/hooks/calendar/use-calendar-month";
import { usePopover } from "@/hooks/calendar/use-popover";
import { formatDayHeading } from "@/lib/format/date";

interface DatePickerOptions {
  value: string;
  onChange: (date: string) => void;
}

/** A month calendar under a field; it closes on a pick, Esc or a click outside it. */
export function useDatePicker({ value, onChange }: DatePickerOptions) {
  const popover = usePopover();
  const calendar = useCalendarMonth(popover.open, { from: value, to: value }, 1);

  function toggle() {
    if (!popover.open) calendar.showDate(value);
    popover.setOpen(!popover.open);
  }

  function pick(date: string) {
    onChange(date);
    popover.close();
  }

  return {
    ...popover,
    calendar,
    valueLabel: formatDayHeading(value, 0),
    toggle,
    pick,
    pickToday: () => pick(calendar.today),
  };
}
