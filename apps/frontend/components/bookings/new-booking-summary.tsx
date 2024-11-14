import { ActionButton } from "@/components/ui/action-button";
import type { SummaryRow } from "@/types/bookings";
import "@/scss/components/bookings/new-booking-summary.scss";

interface NewBookingSummaryProps {
  rows: SummaryRow[];
  lines: { key: number; name: string; calculation: string; total: string }[];
  vat: string;
  total: string;
  /** Why the booking can't be saved yet; null when it can. */
  blockReason: string | null;
  saving: boolean;
  onSave: () => void;
}

/** The sticky summary beside the form: who, when, what it costs, and the save button. */
export function NewBookingSummary({
  rows,
  lines,
  vat,
  total,
  blockReason,
  saving,
  onSave,
}: NewBookingSummaryProps) {
  return (
    <aside className="new_booking_summary" aria-label="Opsummering">
      <h2 className="new_booking_summary_heading">Opsummering</h2>
      <dl className="new_booking_summary_rows">
        {rows.map((row) => (
          <div key={row.label} className="new_booking_summary_row">
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <hr className="new_booking_summary_rule" />
      {lines.length === 0 && <p className="new_booking_summary_empty">Ingen produkter endnu.</p>}
      {lines.map((line) => (
        <div key={line.key} className="new_booking_summary_line">
          <span>
            {line.name}
            {line.calculation && (
              <span className="new_booking_summary_calculation"> · {line.calculation}</span>
            )}
          </span>
          <span className="new_booking_summary_amount">{line.total}</span>
        </div>
      ))}
      <div className="new_booking_summary_vat">
        <span>Heraf moms</span>
        <span>{vat}</span>
      </div>
      <hr className="new_booking_summary_rule" />
      <div className="new_booking_summary_total">
        <span>I alt inkl. moms</span>
        <span className="new_booking_summary_total_amount">{total}</span>
      </div>
      <ActionButton tone="primary" disabled={blockReason !== null} busy={saving} onClick={onSave}>
        {saving ? "Gemmer…" : "Gem booking"}
      </ActionButton>
      {blockReason && <p className="new_booking_summary_reason">{blockReason}</p>}
    </aside>
  );
}
