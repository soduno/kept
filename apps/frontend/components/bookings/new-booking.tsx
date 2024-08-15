"use client";

import Link from "next/link";
import { Checkbox } from "@/components/auth/checkbox";
import { NewBookingClash } from "@/components/bookings/new-booking-clash";
import { NewBookingFree } from "@/components/bookings/new-booking-free";
import { NewBookingPlan } from "@/components/bookings/new-booking-plan";
import { NewBookingPrice } from "@/components/bookings/new-booking-price";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { BOOKINGS_HREF } from "@/constants/navigation/navigation.constants";
import { useNewBooking } from "@/hooks/bookings/use-new-booking";
import type { NewBookingPrefill } from "@/lib/bookings/new-booking-link";
import "@/scss/components/bookings/new-booking.scss";

export function NewBooking({ prefill }: { prefill: NewBookingPrefill }) {
  const booking = useNewBooking(prefill);

  return (
    <>
      <header className="new_booking_header">
        <div>
          <Link className="new_booking_back" href={BOOKINGS_HREF}>
            ‹ Bookinger
          </Link>
          <h1 className="new_booking_title">Ny booking</h1>
        </div>
        <div className="new_booking_actions">
          <Link className="new_booking_cancel" href={BOOKINGS_HREF}>
            Annullér
          </Link>
          <button
            className="new_booking_save"
            type="button"
            disabled={!booking.canSave || booking.saving}
            aria-busy={booking.saving}
            onClick={booking.save}
          >
            {booking.saving ? "Gemmer…" : "Gem booking"}
          </button>
        </div>
      </header>

      <FormError message={booking.error} />

      <div className="new_booking_body">
        <section className="new_booking_details" aria-label="Bookingdetaljer">
          <div className="new_booking_grid">
            <FormField id="customer" label="Kunde">
              <input
                id="customer"
                className="form_field_control"
                list="customer-options"
                placeholder="Søg kunde"
                value={booking.customerText}
                onChange={booking.changeCustomer}
                aria-invalid={booking.customerMissing}
              />
              <datalist id="customer-options">
                {booking.customerOptions.map((customer) => (
                  <option key={customer} value={customer} />
                ))}
              </datalist>
              {booking.customerMissing && (
                <span className="form_field_hint">Vælg en kunde fra listen.</span>
              )}
            </FormField>
            <FormField id="product" label="Produkt / ydelse">
              <select
                id="product"
                className="form_field_control"
                value={booking.productId}
                onChange={booking.changeProduct}
              >
                {booking.productOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="resource" label="Ressource">
              <select
                id="resource"
                className="form_field_control"
                value={booking.resourceId}
                onChange={booking.changeResource}
              >
                {booking.resourceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="date" label="Dato">
              <input id="date" className="form_field_control" value={booking.dateLabel} readOnly />
            </FormField>
            <FormField id="start" label="Fra">
              <select
                id="start"
                className="form_field_control"
                value={booking.start}
                onChange={booking.changeStart}
              >
                {booking.timeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="end" label="Til">
              <select
                id="end"
                className="form_field_control"
                value={booking.end}
                onChange={booking.changeEnd}
              >
                {booking.timeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          {booking.hasClash ? (
            <NewBookingClash
              resourceName={booking.resourceName}
              clashLabel={booking.clashLabel}
              suggestions={booking.suggestions}
              onPick={booking.pickSuggestion}
            />
          ) : (
            <NewBookingFree resourceName={booking.resourceName} rangeLabel={booking.rangeLabel} />
          )}

          <div className="new_booking_grid">
            <FormField id="participants" label="Antal deltagere">
              <input
                id="participants"
                className="form_field_control"
                type="number"
                min={1}
                value={booking.participants}
                onChange={booking.changeParticipants}
              />
            </FormField>
            <FormField id="add-on" label="Tilvalg">
              <select
                id="add-on"
                className="form_field_control"
                value={booking.addOnId}
                onChange={booking.changeAddOn}
              >
                {booking.addOnOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField id="note" label="Intern note">
            <textarea
              id="note"
              className="form_field_control"
              placeholder="Fx særlige ønsker eller adgangskode til døren"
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

        <aside className="new_booking_aside" aria-label="Dagens plan og pris">
          <NewBookingPlan
            heading={booking.planHeading}
            hours={booking.planHours}
            bookings={booking.planBookings}
            newBooking={booking.planNewBooking}
            hasClash={booking.hasClash}
          />
          <NewBookingPrice lines={booking.priceLines} total={booking.priceTotal} />
        </aside>
      </div>
    </>
  );
}
