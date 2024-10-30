"use client";

import { ActionButton } from "@/components/ui/action-button";
import { CalendarMonth } from "@/components/ui/calendar-month";
import { Icon } from "@/components/ui/icon";
import { useDateRangePicker } from "@/hooks/calendar/use-date-range-picker";
import type { DateRange } from "@/types/calendar";
import "@/scss/components/ui/date-range-picker.scss";

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

/** The period a page shows: a button that opens shortcuts, date fields and two months. */
export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const picker = useDateRangePicker({ value, onChange });

  return (
    <div ref={picker.rootRef} className="date_range_picker">
      <button
        ref={picker.triggerRef}
        className="date_range_picker_trigger"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={picker.open}
        aria-controls="date-range-calendar"
        onClick={picker.toggle}
        onKeyDown={picker.onKeyDown}
      >
        <span className="date_range_picker_icon">
          <Icon name="calendar" size="field" />
        </span>
        <span className="date_range_picker_text">
          <span className="date_range_picker_caption">Periode</span>
          <span className="date_range_picker_value">{picker.valueLabel}</span>
        </span>
        <Icon name="chevron-down" size="field" />
      </button>

      {picker.open && (
        <div
          id="date-range-calendar"
          className="date_range_picker_popover"
          role="dialog"
          aria-label="Vælg periode"
          onKeyDown={picker.onKeyDown}
        >
          <ul className="date_range_picker_shortcuts">
            {picker.shortcuts.map((shortcut) => (
              <li key={shortcut.label}>
                <button
                  className="date_range_picker_shortcut"
                  type="button"
                  aria-pressed={shortcut.selected}
                  onClick={shortcut.choose}
                >
                  {shortcut.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="date_range_picker_main">
            <div className="date_range_picker_fields">
              <label className="date_range_picker_field">
                Fra
                <input
                  className="date_range_picker_input"
                  value={picker.fromText}
                  onChange={picker.changeFrom}
                  placeholder="dd-mm-åååå"
                  inputMode="numeric"
                />
              </label>
              <span className="date_range_picker_arrow" aria-hidden="true">
                →
              </span>
              <label className="date_range_picker_field">
                Til
                <input
                  className="date_range_picker_input"
                  value={picker.toText}
                  onChange={picker.changeTo}
                  placeholder="dd-mm-åååå"
                  inputMode="numeric"
                />
              </label>
            </div>
            <CalendarMonth calendar={picker.calendar} onPick={picker.pick} />
            <div className="date_range_picker_foot">
              <span
                className="date_range_picker_summary"
                data-tone={picker.tooLong ? "warning" : "default"}
                aria-live="polite"
              >
                {picker.summary}
              </span>
              <div className="date_range_picker_buttons">
                <ActionButton tone="quiet" onClick={picker.close}>
                  Annuller
                </ActionButton>
                <ActionButton tone="primary" onClick={picker.apply} disabled={picker.tooLong}>
                  Vis periode
                </ActionButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
