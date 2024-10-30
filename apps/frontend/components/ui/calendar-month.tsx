import { WEEKDAY_LABELS } from "@/constants/calendar/calendar.constants";
import type { useCalendarMonth } from "@/hooks/calendar/use-calendar-month";
import "@/scss/components/ui/calendar-month.scss";

interface CalendarMonthProps {
  calendar: ReturnType<typeof useCalendarMonth>;
  onPick: (date: string) => void;
}

/** One month, or several side by side, Monday first, stepped with the buttons at either end. */
export function CalendarMonth({ calendar, onPick }: CalendarMonthProps) {
  const lastIndex = calendar.months.length - 1;

  return (
    <div ref={calendar.gridRef} className="calendar_month">
      {calendar.months.map((month, index) => (
        <div key={month.month} className="calendar_month_month">
          <div className="calendar_month_head">
            {index === 0 ? (
              <button
                className="calendar_month_step"
                type="button"
                aria-label="Forrige måned"
                onClick={calendar.previousMonth}
              >
                ‹
              </button>
            ) : (
              <span className="calendar_month_spacer" />
            )}
            <span className="calendar_month_title" aria-live="polite">
              {month.label}
            </span>
            {index === lastIndex ? (
              <button
                className="calendar_month_step"
                type="button"
                aria-label="Næste måned"
                onClick={calendar.nextMonth}
              >
                ›
              </button>
            ) : (
              <span className="calendar_month_spacer" />
            )}
          </div>

          <table className="calendar_month_grid" onKeyDown={calendar.onGridKeyDown}>
            <thead>
              <tr>
                {WEEKDAY_LABELS.map((weekday) => (
                  <th
                    key={weekday.short}
                    className="calendar_month_weekday"
                    scope="col"
                    abbr={weekday.long}
                  >
                    {weekday.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {month.weeks.map((week) => (
                <tr key={week[0]?.date}>
                  {week.map((day) =>
                    day.inMonth ? (
                      <td
                        key={day.date}
                        className="calendar_month_cell"
                        data-in-range={day.inRange}
                        data-range-start={day.rangeStart}
                        data-range-end={day.rangeEnd}
                      >
                        <button
                          className="calendar_month_day"
                          type="button"
                          tabIndex={day.active ? 0 : -1}
                          data-date={day.date}
                          aria-label={day.label}
                          aria-pressed={day.selected}
                          aria-current={day.today ? "date" : undefined}
                          onClick={() => onPick(day.date)}
                        >
                          {day.number}
                        </button>
                      </td>
                    ) : (
                      <td key={day.date} className="calendar_month_cell" />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
