"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { DAY_STEPS, MONTH_STEPS } from "@/constants/calendar/calendar.constants";
import { calendarWeeks } from "@/lib/calendar/calendar-weeks";
import { addDays, addMonths, formatDayHeading, formatMonth, todayIso } from "@/lib/format/date";
import type { CalendarMonthView, DateRange } from "@/types/calendar";

function firstOfMonth(isoDate: string): string {
  return `${isoDate.slice(0, 7)}-01`;
}

/** The first month shown once `date` has to be on screen among `monthCount` months. */
function monthShowing(firstMonth: string, date: string, monthCount: number): string {
  const lastMonth = addMonths(firstMonth, monthCount - 1);
  if (date < firstMonth) return firstOfMonth(date);
  if (firstOfMonth(date) > lastMonth) return addMonths(firstOfMonth(date), 1 - monthCount);
  return firstMonth;
}

/**
 * One month or several side by side, with a highlighted day moved by the arrow keys and the
 * month buttons. Days outside a month are left out, so each date is in the grid once.
 */
export function useCalendarMonth(open: boolean, selection: DateRange, monthCount: number) {
  const [activeDate, setActiveDate] = useState(selection.from);
  const [firstMonth, setFirstMonth] = useState(firstOfMonth(selection.from));
  const gridRef = useRef<HTMLDivElement>(null);
  /** Set when opening or moving with the keys; the month buttons keep their own focus. */
  const focusActiveDay = useRef(false);

  useEffect(() => {
    if (!open || !focusActiveDay.current) return;
    focusActiveDay.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${activeDate}"]`)?.focus();
  }, [open, activeDate]);

  function moveTo(date: string) {
    setActiveDate(date);
    setFirstMonth((current) => monthShowing(current, date, monthCount));
  }

  function showDate(date: string) {
    focusActiveDay.current = true;
    moveTo(date);
  }

  function onGridKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const days = DAY_STEPS[event.key];
    const months = MONTH_STEPS[event.key];
    if (days === undefined && months === undefined) return;
    event.preventDefault();
    focusActiveDay.current = true;
    moveTo(days === undefined ? addMonths(activeDate, months ?? 0) : addDays(activeDate, days));
  }

  function stepMonths(months: number) {
    setFirstMonth((current) => addMonths(current, months));
    setActiveDate((current) => addMonths(current, months));
  }

  const today = todayIso();
  const ranged = selection.from !== selection.to;
  const months: CalendarMonthView[] = Array.from({ length: monthCount }, (_, index) => {
    const month = addMonths(firstMonth, index);
    const label = formatMonth(month);
    return {
      month,
      label: `${label.charAt(0).toUpperCase()}${label.slice(1)}`,
      weeks: calendarWeeks(month).map((week) =>
        week.map((date) => ({
          date,
          number: String(Number(date.slice(8))),
          label: formatDayHeading(date, 0),
          inMonth: date.slice(0, 7) === month.slice(0, 7),
          today: date === today,
          selected: date === selection.from || date === selection.to,
          inRange: date > selection.from && date < selection.to,
          rangeStart: ranged && date === selection.from,
          rangeEnd: ranged && date === selection.to,
          active: date === activeDate,
        })),
      ),
    };
  });

  return {
    gridRef,
    today,
    showDate,
    months,
    previousMonth: () => stepMonths(-1),
    nextMonth: () => stepMonths(1),
    onGridKeyDown,
  };
}
