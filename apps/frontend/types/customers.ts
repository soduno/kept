import type { CustomerKind, PaymentTerms } from "@kept/contracts";
import type { AVATAR_TINTS, CUSTOMER_FILTERS } from "@/constants/customers/customers.constants";

export type CustomerFilter = (typeof CUSTOMER_FILTERS)[number]["value"];
export type AvatarTint = (typeof AVATAR_TINTS)[number];

export interface UpcomingBooking {
  title: string;
  resource: string;
  when: string;
}

export interface CustomerRow {
  id: string;
  name: string;
  email: string;
  initials: string;
  tint: AvatarTint;
  kindLabel: string;
  bookingCount: number;
  revenue: string;
  lastBooking: string;
  selected: boolean;
}

export interface CustomerDetail {
  name: string;
  initials: string;
  tint: AvatarTint;
  subtitle: string;
  details: { label: string; value: string }[];
  synced: boolean;
  syncLabel: string;
  upcoming: (UpcomingBooking & { id: string })[];
  openInvoices: string;
  paidThisYear: string;
}

/** The customer form as typed; empty strings become null in the API. */
export interface CustomerFormValues {
  name: string;
  kind: CustomerKind;
  email: string;
  phone: string;
  address: string;
  postalCity: string;
  cvr: string;
  ean: string;
  paymentTerms: PaymentTerms;
}
