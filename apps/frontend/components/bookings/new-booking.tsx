"use client";

import Link from "next/link";
import { Checkbox } from "@/components/auth/checkbox";
import { NewBookingCustomer } from "@/components/bookings/new-booking-customer";
import { NewBookingLine } from "@/components/bookings/new-booking-line";
import { NewBookingSummary } from "@/components/bookings/new-booking-summary";
import { NewBookingWindowFields } from "@/components/bookings/new-booking-window-fields";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { SmallButton } from "@/components/ui/small-button";
import { BOOKINGS_HREF } from "@/constants/navigation/navigation.constants";
import { useNewBooking } from "@/hooks/bookings/use-new-booking";
import "@/scss/components/bookings/new-booking.scss";

export function NewBooking({ today }: { today: string }) {
  const booking = useNewBooking(today);

  return (
    <>
      <header className="new_booking_header">
        <div>
          <Link className="new_booking_back" href={BOOKINGS_HREF}>
            ‹ Bookinger
          </Link>
          <h1 className="new_booking_title">Ny booking</h1>
        </div>
        <Link className="new_booking_cancel" href={BOOKINGS_HREF}>
          Annullér
        </Link>
      </header>

      <FormError message={booking.error} />

      <div className="new_booking_body">
        <div className="new_booking_form">
          <section className="new_booking_box" aria-labelledby="new-booking-customer">
            <div className="new_booking_box_head">
              <span className="new_booking_number">1</span>
              <h2 id="new-booking-customer" className="new_booking_box_heading">
                Kunde
              </h2>
            </div>
            <NewBookingCustomer
              customer={booking.customer}
              query={booking.customerQuery}
              matches={booking.customerMatches}
              listOpen={booking.customerListOpen}
              onQueryChange={booking.changeCustomerQuery}
              onPick={booking.pickCustomer}
              onClear={booking.clearCustomer}
            />
          </section>

          <section className="new_booking_box" aria-labelledby="new-booking-period">
            <div className="new_booking_box_head">
              <span className="new_booking_number">2</span>
              <h2 id="new-booking-period" className="new_booking_box_heading">
                Periode
              </h2>
              <span className="new_booking_badge">{booking.periodBadge}</span>
            </div>
            {!booking.perLine && (
              <>
                <NewBookingWindowFields
                  id="booking"
                  window={booking.window}
                  timeOptions={booking.timeOptions}
                  variant="shared"
                  onChange={booking.changeWindow}
                />
                <div className="new_booking_quick">
                  <span className="new_booking_quick_label">Hurtigvalg:</span>
                  {booking.quickPeriods.map((quick) => (
                    <SmallButton
                      key={quick.value}
                      size="medium"
                      pressed={quick.selected}
                      onClick={() => booking.pickQuick(quick)}
                    >
                      {quick.label}
                    </SmallButton>
                  ))}
                </div>
              </>
            )}
            <div className="new_booking_per_line" data-checked={booking.perLine}>
              <Checkbox
                name="perLine"
                align="start"
                checked={booking.perLine}
                onChange={booking.togglePerLine}
              >
                <span className="new_booking_per_line_title">Forskellig periode pr. produkt</span>
                <span className="new_booking_per_line_text">
                  Hvert produkt får sin egen udlevering og retur under Produkter.
                </span>
              </Checkbox>
            </div>
          </section>

          <section className="new_booking_box" aria-labelledby="new-booking-products">
            <div className="new_booking_box_head">
              <span className="new_booking_number">3</span>
              <h2 id="new-booking-products" className="new_booking_box_heading">
                Produkter
              </h2>
              <span className="new_booking_box_hint">
                Én booking kan have ét eller flere produkter. Ledighed regnes ud fra antal på lager
                i hele perioden.
              </span>
            </div>
            {booking.lines.length > 0 && (
              <ul className="new_booking_lines">
                {booking.lines.map((line) => (
                  <NewBookingLine
                    key={line.key}
                    line={line}
                    perLine={booking.perLine}
                    timeOptions={booking.timeOptions}
                    onIncrease={() => booking.increase(line.key, line.quantity)}
                    onDecrease={() => booking.decrease(line.key, line.quantity)}
                    onRemove={() => booking.removeLine(line.key)}
                    onWindowChange={(change) => booking.changeLineWindow(line.key, change)}
                    onMoveToFreeTime={() => booking.moveToFreeTime(line.key)}
                    onPickAlternative={() => booking.pickAlternative(line.key)}
                  />
                ))}
              </ul>
            )}
            <div className="new_booking_add">
              <input
                className="new_booking_add_input"
                aria-label="Tilføj produkt"
                aria-controls="product-matches"
                autoComplete="off"
                placeholder="+ Tilføj produkt – søg efter navn eller type"
                value={booking.productQuery}
                onChange={booking.changeProductQuery}
              />
              {booking.productListOpen && (
                <ul id="product-matches" className="new_booking_add_list" aria-live="polite">
                  {booking.productMatches.map((product) => (
                    <li key={product.id}>
                      <button
                        className="new_booking_add_option"
                        type="button"
                        onClick={() => booking.addProduct(product.id)}
                      >
                        <b>{product.name}</b>
                        <span className="new_booking_add_detail">{product.detail}</span>
                      </button>
                    </li>
                  ))}
                  {booking.productMatches.length === 0 && (
                    <li className="new_booking_add_empty">Ingen produkter matcher søgningen.</li>
                  )}
                </ul>
              )}
            </div>
          </section>

          <section className="new_booking_box" aria-labelledby="new-booking-details">
            <div className="new_booking_box_head">
              <span className="new_booking_number">4</span>
              <h2 id="new-booking-details" className="new_booking_box_heading">
                Detaljer
              </h2>
            </div>
            <FormField id="note" label="Intern note">
              <textarea
                id="note"
                className="form_field_control"
                placeholder="Fx særlige ønsker, afhentning eller adgangskode"
                value={booking.internalNote}
                onChange={booking.changeNote}
              />
            </FormField>
            <Checkbox
              name="sendConfirmation"
              checked={booking.sendConfirmation}
              onChange={booking.setSendConfirmation}
            >
              Send bekræftelse til kunden på e-mail
            </Checkbox>
          </section>
        </div>

        <NewBookingSummary
          rows={booking.summaryRows}
          lines={booking.summaryLines}
          vat={booking.vat}
          total={booking.total}
          blockReason={booking.blockReason}
          saving={booking.saving}
          onSave={booking.save}
        />
      </div>
    </>
  );
}
