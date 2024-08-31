import type {
  InvoiceBookingDto,
  InvoiceBookingsQuery,
  InvoiceDto,
  InvoiceListItemDto,
  InvoiceNumberDto,
  InvoiceQuery,
  InvoicesSummaryDto,
  Page,
  SaveInvoiceBody,
  SendInvoiceBody,
} from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";
import { queryString } from "@/lib/api/query-string";

export function fetchInvoices(
  client: ApiClient,
  query: InvoiceQuery,
): Promise<Page<InvoiceListItemDto>> {
  return client.get(`/invoices${queryString(query)}`);
}

export function fetchInvoicesSummary(client: ApiClient): Promise<InvoicesSummaryDto> {
  return client.get("/invoices/summary");
}

export function fetchNextInvoiceNumber(client: ApiClient): Promise<InvoiceNumberDto> {
  return client.get("/invoices/next-number");
}

export function fetchReadyBookings(
  client: ApiClient,
  query: InvoiceBookingsQuery,
): Promise<InvoiceBookingDto[]> {
  return client.get(`/invoices/ready-bookings${queryString(query)}`);
}

export function fetchInvoice(client: ApiClient, id: string): Promise<InvoiceDto> {
  return client.get(`/invoices/${id}`);
}

export function createInvoice(client: ApiClient, body: SaveInvoiceBody): Promise<InvoiceDto> {
  return client.post("/invoices", body);
}

export function sendInvoice(
  client: ApiClient,
  id: string,
  body: SendInvoiceBody,
): Promise<InvoiceDto> {
  return client.post(`/invoices/${id}/send`, body);
}
