import type { BookingDetailDto } from "@kept/contracts";
import { bookingProduct } from "./booking-period.js";
import type { DetailRow } from "./bookings.repository.js";

export function bookingDetail(row: DetailRow): BookingDetailDto {
  return {
    id: row.id,
    number: row.number,
    title: row.title,
    status: row.status,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    returnable: row.returnable,
    returnedAt: row.returnedAt?.toISOString() ?? null,
    overdue: row.overdue,
    total: row.total,
    internalNote: row.internalNote,
    invoiceId: row.invoiceId,
    products: row.products.map(bookingProduct),
    customer: customerOf(row),
  };
}

function customerOf(row: DetailRow): BookingDetailDto["customer"] {
  if (!row.customerId || !row.customerName) return null;
  return {
    id: row.customerId,
    name: row.customerName,
    email: row.customerEmail,
    phone: row.customerPhone,
  };
}
