import Link from "next/link";
import { CustomerAvatar } from "@/components/customers/customer-avatar";
import {
  INVOICES_HREF,
  NEW_BOOKING_HREF,
  NEW_INVOICE_HREF,
} from "@/constants/navigation/navigation.constants";
import type { CustomerDetail } from "@/types/customers";
import "@/scss/components/customers/customer-card.scss";

export function CustomerCard({ detail, onEdit }: { detail: CustomerDetail; onEdit: () => void }) {
  return (
    <aside className="customer_card" aria-label="Kundekort">
      <section className="customer_card_panel" data-gap="wide">
        <div className="customer_card_head">
          <CustomerAvatar initials={detail.initials} tint={detail.tint} size="card" />
          <div className="customer_card_identity">
            <h2 className="customer_card_name">{detail.name}</h2>
            <div className="customer_card_subtitle">{detail.subtitle}</div>
          </div>
          <button
            className="customer_card_edit"
            type="button"
            aria-label="Rediger kunde"
            onClick={onEdit}
          >
            ✎
          </button>
        </div>
        <div className="customer_card_actions">
          <Link className="customer_card_primary" href={NEW_BOOKING_HREF}>
            + Ny booking
          </Link>
          <Link className="customer_card_secondary" href={NEW_INVOICE_HREF}>
            Opret faktura
          </Link>
        </div>
        <div className="customer_card_rule" />
        <dl className="customer_card_details">
          {detail.details.map((entry) => (
            <div key={entry.label} className="customer_card_detail">
              <dt>{entry.label}</dt>
              <dd>{entry.value}</dd>
            </div>
          ))}
          <div className="customer_card_detail">
            <dt>Regnskab</dt>
            <dd className="customer_card_synced" data-synced={detail.synced}>
              {detail.syncLabel}
            </dd>
          </div>
        </dl>
      </section>

      <section className="customer_card_panel">
        <h2 className="customer_card_heading">Kommende bookinger</h2>
        {detail.upcoming.map((booking) => (
          <Link key={booking.id} className="customer_card_booking" href={NEW_BOOKING_HREF}>
            <span>
              <b className="customer_card_booking_title">{booking.title}</b>
              <span className="customer_card_booking_resource">{booking.resource}</span>
            </span>
            <span className="customer_card_booking_when">{booking.when}</span>
          </Link>
        ))}
        {detail.upcoming.length === 0 && (
          <p className="customer_card_empty">Ingen kommende bookinger.</p>
        )}
      </section>

      <section className="customer_card_panel" data-size="small">
        <h2 className="customer_card_heading">Fakturaer</h2>
        <dl className="customer_card_details">
          <div className="customer_card_detail">
            <dt>Åbne</dt>
            <dd>{detail.openInvoices}</dd>
          </div>
          <div className="customer_card_detail">
            <dt>Betalt i år</dt>
            <dd>{detail.paidThisYear}</dd>
          </div>
        </dl>
        <Link className="customer_card_all" href={INVOICES_HREF}>
          Se alle fakturaer ›
        </Link>
      </section>
    </aside>
  );
}
