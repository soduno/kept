import Link from "next/link";
import type { ChangeEvent } from "react";
import { SmallButton } from "@/components/ui/small-button";
import { CUSTOMERS_HREF } from "@/constants/navigation/navigation.constants";
import type { CustomerMatch } from "@/types/bookings";
import "@/scss/components/bookings/new-booking-customer.scss";

interface NewBookingCustomerProps {
  customer: { name: string; initials: string; summary: string } | null;
  query: string;
  matches: CustomerMatch[];
  listOpen: boolean;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onPick: (customerId: string) => void;
  onClear: () => void;
}

/** The chosen customer as a card, or a search over name, e-mail and phone. */
export function NewBookingCustomer({
  customer,
  query,
  matches,
  listOpen,
  onQueryChange,
  onPick,
  onClear,
}: NewBookingCustomerProps) {
  if (customer) {
    return (
      <div className="new_booking_customer_card">
        <span className="new_booking_customer_avatar">{customer.initials}</span>
        <div className="new_booking_customer_text">
          <b className="new_booking_customer_name">{customer.name}</b>
          <span className="new_booking_customer_summary">{customer.summary}</span>
        </div>
        <SmallButton size="medium" onClick={onClear}>
          Skift kunde
        </SmallButton>
      </div>
    );
  }

  return (
    <div className="new_booking_customer">
      <label className="form_field_label" htmlFor="customer-search">
        Navn, e-mail eller telefon
      </label>
      <input
        id="customer-search"
        className="form_field_control"
        aria-controls="customer-matches"
        autoComplete="off"
        placeholder="Søg efter kunde"
        value={query}
        onChange={onQueryChange}
      />
      {listOpen && (
        <ul id="customer-matches" className="new_booking_customer_list" aria-live="polite">
          {matches.map((match) => (
            <li key={match.id}>
              <button
                className="new_booking_customer_option"
                type="button"
                onClick={() => onPick(match.id)}
              >
                <span className="new_booking_customer_initials">{match.initials}</span>
                <span className="new_booking_customer_text">
                  <span className="new_booking_customer_option_name">
                    {match.before}
                    <b>{match.match}</b>
                    {match.after}
                  </span>
                  <span className="new_booking_customer_summary">{match.contact}</span>
                </span>
              </button>
            </li>
          ))}
          {matches.length === 0 && (
            <li className="new_booking_customer_empty">Ingen kunder matcher "{query}".</li>
          )}
          <li className="new_booking_customer_create">
            <Link href={CUSTOMERS_HREF}>+ Opret ny kunde</Link>
          </li>
        </ul>
      )}
    </div>
  );
}
