import { NEW_INVOICE_HREF } from "@/constants/navigation/navigation.constants";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A link that opens a new invoice for the customer, with their ready bookings listed. */
export function newInvoiceHref(customerId: string): string {
  return `${NEW_INVOICE_HREF}?${new URLSearchParams({ customer: customerId })}`;
}

/** The customer the link names, or empty when it names none or an invalid one. */
export function readNewInvoiceCustomer(
  params: Record<string, string | string[] | undefined>,
): string {
  const customer = params.customer;
  return typeof customer === "string" && UUID_PATTERN.test(customer) ? customer : "";
}
