"use client";

import { BookingDetailRows } from "@/components/bookings/booking-detail-rows";
import { CustomerAvatar } from "@/components/customers/customer-avatar";
import { ActionButton } from "@/components/ui/action-button";
import { ActionLink } from "@/components/ui/action-link";
import { Icon } from "@/components/ui/icon";
import { StatusPill } from "@/components/ui/status-pill";
import { useBookingDrawer } from "@/hooks/bookings/use-booking-drawer";
import "@/scss/components/bookings/booking-drawer.scss";

interface BookingDrawerProps {
  bookingId: string;
  onClose: () => void;
}

export function BookingDrawer({ bookingId, onClose }: BookingDrawerProps) {
  const {
    dialogRef,
    loading,
    booking,
    close,
    closeFromBackdrop,
    cancel,
    registerReturn,
    returning,
  } = useBookingDrawer(bookingId);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard closes a modal dialog with Esc natively.
    <dialog
      ref={dialogRef}
      className="booking_drawer"
      aria-labelledby="booking-drawer-title"
      aria-busy={loading}
      onClose={onClose}
      onClick={closeFromBackdrop}
    >
      <div className="booking_drawer_body">
        <header className="booking_drawer_head">
          {booking && <StatusPill tone={booking.status.tone}>{booking.status.label}</StatusPill>}
          <button className="booking_drawer_close" type="button" aria-label="Luk" onClick={close}>
            <Icon name="close" size="field" />
          </button>
        </header>

        {loading && (
          <div className="booking_drawer_skeleton" aria-hidden="true">
            <span className="booking_drawer_skeleton_line" data-size="title" />
            <span className="booking_drawer_skeleton_line" />
            <span className="booking_drawer_skeleton_block" />
            <span className="booking_drawer_skeleton_block" />
          </div>
        )}

        {!loading && !booking && (
          <p className="booking_drawer_empty" id="booking-drawer-title">
            Bookingen findes ikke længere.
          </p>
        )}

        {booking && (
          <>
            <div>
              <h2 className="booking_drawer_title" id="booking-drawer-title">
                {booking.title}
              </h2>
              <p className="booking_drawer_date">{booking.reference}</p>
            </div>

            {booking.overlap && (
              <p className="booking_drawer_overlap" role="alert">
                <Icon name="alert" size="field" square />
                <span>
                  <b>Kollision:</b> {booking.overlap}
                </span>
              </p>
            )}

            <section className="booking_drawer_section">
              <h3 className="booking_drawer_heading">Booking</h3>
              <BookingDetailRows rows={booking.bookingRows} />
            </section>

            <section className="booking_drawer_section">
              <h3 className="booking_drawer_heading">Produkter ({booking.products.length})</h3>
              <ul className="booking_drawer_products">
                {booking.products.map((product) => (
                  <li
                    key={product.name}
                    className="booking_drawer_product"
                    data-taken={product.taken}
                  >
                    <span className="booking_drawer_product_name">
                      {product.name}
                      {product.period && (
                        <span className="booking_drawer_product_period">{product.period}</span>
                      )}
                    </span>
                    <span className="booking_drawer_product_type">{product.typeName}</span>
                    <span className="booking_drawer_product_quantity">{product.quantity}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="booking_drawer_section">
              <h3 className="booking_drawer_heading">Kunde</h3>
              {booking.customer ? (
                <div className="booking_drawer_customer">
                  <CustomerAvatar
                    initials={booking.customer.initials}
                    tint={booking.customer.tint}
                    size="row"
                  />
                  <div>
                    <div className="booking_drawer_customer_name">{booking.customer.name}</div>
                    {booking.customer.contact.map((line) => (
                      <div key={line} className="booking_drawer_customer_contact">
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="booking_drawer_empty">Fra en forbundet kalender, uden kunde.</p>
              )}
            </section>

            {booking.paymentRows.length > 0 && (
              <section className="booking_drawer_section">
                <h3 className="booking_drawer_heading">Betaling</h3>
                <BookingDetailRows rows={booking.paymentRows} />
              </section>
            )}

            <section className="booking_drawer_section">
              <h3 className="booking_drawer_heading">Note</h3>
              {booking.note ? (
                <p className="booking_drawer_note">{booking.note}</p>
              ) : (
                <p className="booking_drawer_empty">Ingen note på bookingen.</p>
              )}
            </section>
          </>
        )}

        {booking && (booking.returnable || booking.invoiceHref || booking.cancellable) && (
          <footer className="booking_drawer_actions">
            {booking.returnable && (
              <ActionButton tone="primary" onClick={registerReturn} busy={returning}>
                {returning ? "Registrerer…" : "Registrér retur"}
              </ActionButton>
            )}
            {booking.invoiceHref && (
              <ActionLink
                href={booking.invoiceHref}
                tone={booking.returnable ? "quiet" : "primary"}
              >
                {booking.invoiceLabel}
              </ActionLink>
            )}
            {booking.cancellable && (
              <ActionButton tone="danger" onClick={cancel}>
                Aflys booking
              </ActionButton>
            )}
          </footer>
        )}
      </div>
    </dialog>
  );
}
