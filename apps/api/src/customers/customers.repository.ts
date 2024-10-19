import type { CreateCustomerBody, CustomerQuery, UpdateCustomerBody } from "@kept/contracts";
import type { Customer, Prisma } from "@kept/db";
import { Injectable, NotFoundException } from "@nestjs/common";
import type { z } from "zod";
import { isRecordNotFound } from "../common/prisma-errors.js";
import { PrismaService } from "../infra/prisma.service.js";

/** The query after parsing, with `limit` defaulted. */
export type ParsedCustomerQuery = z.output<typeof CustomerQuery>;

const UPCOMING_BOOKINGS = 5;

const UPCOMING_INCLUDE = {
  lines: {
    orderBy: { position: "asc" },
    select: { quantity: true, product: { select: { name: true } } },
  },
} satisfies Prisma.BookingInclude;

export type UpcomingBooking = Prisma.BookingGetPayload<{ include: typeof UPCOMING_INCLUDE }>;

@Injectable()
export class CustomersRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * One page, newest first: `id < cursor ORDER BY id DESC` on (organization_id, id DESC), or
   * (organization_id, kind, id DESC) with the kind filter. Search narrows the same scan.
   */
  list(organizationId: string, query: ParsedCustomerQuery): Promise<Customer[]> {
    const where: Prisma.CustomerWhereInput = { organizationId };
    if (query.cursor) where.id = { lt: query.cursor };
    if (query.kind === "private") where.kind = "private";
    if (query.kind === "business") where.kind = { in: ["business", "association"] };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { email: { contains: query.search, mode: "insensitive" } },
        { cvr: { startsWith: query.search } },
      ];
    }
    return this.prisma.customer.findMany({
      where,
      orderBy: { id: "desc" },
      take: query.limit + 1,
    });
  }

  async count(organizationId: string): Promise<number> {
    const organization = await this.prisma.organization.findUniqueOrThrow({
      where: { id: organizationId },
      select: { customerCount: true },
    });
    return organization.customerCount;
  }

  /** Every customer by name, for pickers; served by (organization_id, name). */
  options(organizationId: string) {
    return this.prisma.customer.findMany({
      where: { organizationId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true, phone: true, bookingCount: true },
    });
  }

  find(organizationId: string, id: string): Promise<Customer | null> {
    return this.prisma.customer.findUnique({ where: { id, organizationId } });
  }

  /** Served by (customer_id, starts_at). */
  upcomingBookings(customerId: string, from: Date): Promise<UpcomingBooking[]> {
    return this.prisma.booking.findMany({
      where: { customerId, startsAt: { gte: from }, status: { not: "cancelled" } },
      orderBy: { startsAt: "asc" },
      take: UPCOMING_BOOKINGS,
      include: UPCOMING_INCLUDE,
    });
  }

  /** Paid invoices since `from`, over the customer's own invoices (customer_id, id DESC). */
  async paidSince(customerId: string, from: Date): Promise<number> {
    const paid = await this.prisma.invoice.aggregate({
      where: { customerId, status: "paid", paidAt: { gte: from } },
      _sum: { total: true },
    });
    return paid._sum.total ?? 0;
  }

  /** Creates the customer and bumps the organization's counter in one transaction. */
  create(organizationId: string, body: CreateCustomerBody): Promise<Customer> {
    return this.prisma.$transaction(async (tx) => {
      await tx.organization.update({
        where: { id: organizationId },
        data: { customerCount: { increment: 1 } },
      });
      return tx.customer.create({ data: { organizationId, ...body } });
    });
  }

  async update(organizationId: string, id: string, body: UpdateCustomerBody): Promise<Customer> {
    try {
      return await this.prisma.customer.update({ where: { id, organizationId }, data: body });
    } catch (error) {
      if (isRecordNotFound(error)) throw new NotFoundException("customer_not_found");
      throw error;
    }
  }
}
