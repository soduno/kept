import type {
  CreateCustomerBody,
  CustomerDto,
  CustomerListItemDto,
  CustomerOption,
  CustomersSummaryDto,
  Page,
  UpdateCustomerBody,
} from "@kept/contracts";
import type { Customer } from "@kept/db";
import { Injectable, NotFoundException } from "@nestjs/common";
import { productSummary } from "../bookings/product-summary.js";
import { startOfYear, toIsoDate } from "../common/iso-date.js";
import { toPage } from "../common/to-page.js";
import { CustomersRepository, type ParsedCustomerQuery } from "./customers.repository.js";

function toListItem(customer: Customer): CustomerListItemDto {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    kind: customer.kind,
    bookingCount: customer.bookingCount,
    revenue: customer.revenue,
    lastBookedOn: customer.lastBookedOn && toIsoDate(customer.lastBookedOn),
  };
}

@Injectable()
export class CustomersService {
  constructor(private readonly customersRepository: CustomersRepository) {}

  async list(
    organizationId: string,
    query: ParsedCustomerQuery,
  ): Promise<Page<CustomerListItemDto>> {
    const rows = await this.customersRepository.list(organizationId, query);
    return toPage(rows, query.limit, toListItem);
  }

  async summary(organizationId: string): Promise<CustomersSummaryDto> {
    return { count: await this.customersRepository.count(organizationId) };
  }

  async options(organizationId: string): Promise<CustomerOption[]> {
    const customers = await this.customersRepository.options(organizationId);
    return customers.map((customer) => ({ ...customer, email: customer.email ?? "" }));
  }

  async get(organizationId: string, id: string): Promise<CustomerDto> {
    const customer = await this.customersRepository.find(organizationId, id);
    if (!customer) throw new NotFoundException("customer_not_found");
    return this.toDto(customer);
  }

  async create(organizationId: string, body: CreateCustomerBody): Promise<CustomerDto> {
    return this.toDto(await this.customersRepository.create(organizationId, body));
  }

  async update(organizationId: string, id: string, body: UpdateCustomerBody): Promise<CustomerDto> {
    return this.toDto(await this.customersRepository.update(organizationId, id, body));
  }

  private async toDto(customer: Customer): Promise<CustomerDto> {
    const [upcoming, paidThisYear] = await Promise.all([
      this.customersRepository.upcomingBookings(customer.id, new Date()),
      this.customersRepository.paidSince(customer.id, startOfYear()),
    ]);

    return {
      ...toListItem(customer),
      phone: customer.phone,
      address: customer.address,
      postalCity: customer.postalCity,
      cvr: customer.cvr,
      ean: customer.ean,
      paymentTerms: customer.paymentTerms,
      createdAt: customer.createdAt.toISOString(),
      accountingProvider: customer.accountingProvider,
      upcomingBookings: upcoming.map((booking) => ({
        id: booking.id,
        title: booking.title,
        products: productSummary(booking.lines),
        startsAt: booking.startsAt.toISOString(),
      })),
      openInvoicesTotal: customer.openInvoicesTotal,
      paidThisYear,
    };
  }
}
