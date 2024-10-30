"use client";

import { CalendarMonth } from "@/components/ui/calendar-month";
import { Icon } from "@/components/ui/icon";
import { useDatePicker } from "@/hooks/calendar/use-date-picker";
import "@/scss/components/ui/date-picker.scss";

interface DatePickerProps {
  id: string;
  value: string;
  onChange: (date: string) => void;
}

/** A field that opens a month calendar; put it in a `FormField` with the same `id`. */
export function DatePicker({ id, value, onChange }: DatePickerProps) {
  const picker = useDatePicker({ value, onChange });
  const calendarId = `${id}-calendar`;

  return (
    <div ref={picker.rootRef} className="date_picker">
      <button
        ref={picker.triggerRef}
        id={id}
        className="date_picker_trigger"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={picker.open}
        aria-controls={calendarId}
        onClick={picker.toggle}
        onKeyDown={picker.onKeyDown}
      >
        {picker.valueLabel}
        <Icon name="calendar" size="field" />
      </button>

      {picker.open && (
        <div
          id={calendarId}
          className="date_picker_popover"
          role="dialog"
          aria-label="Vælg dato"
          onKeyDown={picker.onKeyDown}
        >
          <CalendarMonth calendar={picker.calendar} onPick={picker.pick} />
          <div className="date_picker_foot">
            <button className="date_picker_shortcut" type="button" onClick={picker.pickToday}>
              I dag
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
