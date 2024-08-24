import type { CustomerDto, CustomerKind, CustomerListItemDto } from "@kept/contracts";
import {
  AVATAR_TINTS,
  CUSTOMER_KINDS,
  PAYMENT_TERM_OPTIONS,
  PROVIDER_LABELS,
} from "@/constants/customers/customers.constants";
import { addDays, formatShortDate, todayIso } from "@/lib/format/date";
import { formatShortDateTime } from "@/lib/format/date-time";
import { formatPrice } from "@/lib/format/money";
import type { AvatarTint, CustomerDetail, CustomerRow } from "@/types/customers";

/** "NA" for "Nordlys ApS", "HC" for "Holm & Co": the first letters of the first two words. */
export function initials(name: string): string {
  return name
    .split(" ")
    .filter((word) => /^\p{L}/u.test(word))
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function kindLabel(kind: CustomerKind): string {
  return CUSTOMER_KINDS.find((option) => option.value === kind)?.label ?? "";
}

/** The same customer always gets the same avatar colour. */
export function customerTint(customerId: string): AvatarTint {
  let sum = 0;
  for (const character of customerId) sum += character.charCodeAt(0);
  return AVATAR_TINTS[sum % AVATAR_TINTS.length] ?? "teal";
}

/** "I dag", "I går" or "2/12"; a dash when the customer hasn't booked yet. */
export function lastBookedLabel(lastBookedOn: string | null): string {
  if (!lastBookedOn) return "–";
  const today = todayIso();
  if (lastBookedOn === today) return "I dag";
  if (lastBookedOn === addDays(today, -1)) return "I går";
  return formatShortDate(lastBookedOn);
}

export function customerRow(customer: CustomerListItemDto, selectedId: string | null): CustomerRow {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email ?? "",
    initials: initials(customer.name),
    tint: customerTint(customer.id),
    kindLabel: kindLabel(customer.kind),
    bookingCount: customer.bookingCount,
    revenue: formatPrice(customer.revenue),
    lastBooking: lastBookedLabel(customer.lastBookedOn),
    selected: customer.id === selectedId,
  };
}

export function customerDetail(customer: CustomerDto): CustomerDetail {
  const address = [customer.address, customer.postalCity].filter(Boolean).join(", ");
  const details = [
    { label: "E-mail", value: customer.email ?? "–" },
    { label: "Telefon", value: customer.phone ?? "–" },
    { label: "Adresse", value: address || "–" },
  ];
  if (customer.kind !== "private") {
    details.push(
      { label: "CVR", value: customer.cvr ?? "–" },
      { label: "EAN (e-faktura)", value: customer.ean ?? "–" },
    );
  }
  const terms = PAYMENT_TERM_OPTIONS.find((option) => option.value === customer.paymentTerms);
  details.push({ label: "Betalingsbetingelser", value: terms?.label ?? "" });

  const provider = customer.accountingProvider;
  return {
    name: customer.name,
    initials: initials(customer.name),
    tint: customerTint(customer.id),
    subtitle: `${kindLabel(customer.kind)} · kunde siden ${customer.createdAt.slice(0, 4)}`,
    details,
    synced: provider !== null,
    syncLabel: provider ? `✓ Synkroniseret med ${PROVIDER_LABELS[provider]}` : "Ikke synkroniseret",
    upcoming: customer.upcomingBookings.map((booking) => ({
      id: booking.id,
      title: booking.title,
      resource: booking.resourceName,
      when: formatShortDateTime(booking.startsAt),
    })),
    openInvoices: formatPrice(customer.openInvoicesTotal),
    paidThisYear: formatPrice(customer.paidThisYear),
  };
}
