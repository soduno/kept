import type {
  CreateCustomerBody,
  CustomerDto,
  CustomerListItemDto,
  CustomerOption,
  CustomerQuery,
  CustomersSummaryDto,
  Page,
  UpdateCustomerBody,
} from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";
import { queryString } from "@/lib/api/query-string";

export function fetchCustomers(
  client: ApiClient,
  query: CustomerQuery,
): Promise<Page<CustomerListItemDto>> {
  return client.get(`/customers${queryString(query)}`);
}

export function fetchCustomersSummary(client: ApiClient): Promise<CustomersSummaryDto> {
  return client.get("/customers/summary");
}

export function fetchCustomerOptions(client: ApiClient): Promise<CustomerOption[]> {
  return client.get("/customers/options");
}

export function fetchCustomer(client: ApiClient, id: string): Promise<CustomerDto> {
  return client.get(`/customers/${id}`);
}

export function createCustomer(client: ApiClient, body: CreateCustomerBody): Promise<CustomerDto> {
  return client.post("/customers", body);
}

export function updateCustomer(
  client: ApiClient,
  id: string,
  body: UpdateCustomerBody,
): Promise<CustomerDto> {
  return client.put(`/customers/${id}`, body);
}
