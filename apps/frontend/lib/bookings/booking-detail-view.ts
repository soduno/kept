import type { BookingDetailDto } from "@kept/contracts";
import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_TONES,
} from "@/constants/bookings/bookings.constants";
import { INVOICES_HREF } from "@/constants/navigation/navigation.constants";
import { bookingDays } from "@/lib/bookings/booking-days";
import { formatMoment } from "@/lib/bookings/booking-window";
import { productSummary } from "@/lib/bookings/product-summary";
import { zonedDate } from "@/lib/bookings/zoned-time";
import { rangeLength } from "@/lib/calendar/date-ranges";
import { customerTint, initials } from "@/lib/customers/customer-view";
import { formatDayRange, formatShortDay, formatWeekday } from "@/lib/format/date";
import { formatClockOf } from "@/lib/format/date-time";
import { formatMoney } from "@/lib/format/money";
import { newInvoiceHref } from "@/lib/invoices/new-invoice-link";
import type { BookingDetail, BookingDetailRow } from "@/types/bookings";

/** `now` is when the booking was fetched: a rental can be returned once it has been handed out. */
export function bookingDetailView(booking: BookingDetailDto, now: number): BookingDetail {
  const linked = booking.status === "linked";
  const handedOut = Date.parse(booking.startsAt) <= now;
  const taken = booking.products.filter((product) => product.conflict);

  return {
    status: booking.overdue
      ? { label: "Forsinket", tone: "warning" }
      : {
          label: BOOKING_STATUS_LABELS[booking.status],
          tone: BOOKING_STATUS_TONES[booking.status],
        },
    title: booking.customer?.name ?? booking.title,
    reference: `${linked ? "Fra kalender" : `Booking #${booking.number}`} · ${periodOf(booking)}`,
    overlap:
      taken.length > 0
        ? `${productSummary(taken)} er booket af andre i samme periode, og der er ikke nok på lager.`
        : null,
    products: booking.products.map((product) => ({
      name: product.name,
      typeName: product.typeName,
      quantity: `${product.quantity} stk.`,
      taken: product.conflict,
      period:
        product.startsAt === booking.startsAt && product.endsAt === booking.endsAt
          ? null
          : `${formatMoment(product.startsAt)} – ${formatMoment(product.endsAt)}`,
    })),
    bookingRows: [
      row("Udlevering", dayAndTime(booking.startsAt)),
      returnRow(booking),
      row("Varighed", duration(booking)),
    ],
    customer: booking.customer && {
      name: booking.customer.name,
      initials: initials(booking.customer.name),
      tint: customerTint(booking.customer.id),
      contact: [booking.customer.email, booking.customer.phone].filter((line) => line !== null),
    },
    paymentRows: linked
      ? []
      : [row("Pris", formatMoney(booking.total)), row("Status", paymentStatus(booking))],
    note: booking.internalNote,
    invoiceHref: invoiceHref(booking),
    invoiceLabel: booking.invoiceId ? "Se faktura" : "Opret faktura",
    cancellable: !linked && booking.invoiceId === null,
    returnable: booking.returnable && booking.returnedAt === null && handedOut,
  };
}

function row(label: string, value: string): BookingDetailRow {
  return { label, value, tone: "default" };
}

function returnRow(booking: BookingDetailDto): BookingDetailRow {
  if (booking.overdue) {
    return {
      label: "Retur",
      value: `${dayAndTime(booking.endsAt)} (ikke afleveret)`,
      tone: "warning",
    };
  }
  if (booking.returnedAt) {
    return row(
      "Retur",
      `${dayAndTime(booking.endsAt)} (afleveret ${formatShortDay(zonedDate(booking.returnedAt))})`,
    );
  }
  return row("Retur", dayAndTime(booking.endsAt));
}

/** "Tirsdag 8. dec kl. 09:00" in Copenhagen time. */
function dayAndTime(isoDateTime: string): string {
  const date = zonedDate(isoDateTime);
  const weekday = formatWeekday(date, 0);
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${formatShortDay(date)} kl. ${formatClockOf(isoDateTime)}`;
}

function periodOf(booking: BookingDetailDto): string {
  const days = bookingDays(booking);
  return formatDayRange(days.from, days.to);
}

/** "4 dage" over several days; "09:00–16:00" within one. */
function duration(booking: BookingDetailDto): string {
  const days = bookingDays(booking);
  if (days.from === days.to) {
    return `${formatClockOf(booking.startsAt)}–${formatClockOf(booking.endsAt)}`;
  }
  return `${rangeLength(days)} dage`;
}

function paymentStatus(booking: BookingDetailDto): string {
  if (booking.invoiceId) return "Faktureret";
  if (booking.status === "awaiting_payment") return "Ikke betalt";
  if (booking.total === 0) return "Gratis";
  return "Ikke faktureret";
}

function invoiceHref(booking: BookingDetailDto): string | null {
  if (booking.invoiceId) return `${INVOICES_HREF}/${booking.invoiceId}`;
  if (booking.customer && booking.total > 0) return newInvoiceHref(booking.customer.id);
  return null;
}
