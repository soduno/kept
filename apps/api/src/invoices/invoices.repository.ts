import {
  type AccountingProvider,
  BOOKING_TIME_ZONE,
  type InvoiceFilter,
  type InvoiceLineInput,
  type InvoiceParty,
  type InvoiceQuery,
  invoiceLineAmount,
  type PaymentTerms,
} from "@kept/contracts";
import type { Invoice, InvoiceEventKind, InvoiceStatus, Prisma } from "@kept/db";
import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import type { z } from "zod";
import { INVOICEABLE_STATUSES } from "../bookings/bookings.constants.js";
import { PrismaService } from "../infra/prisma.service.js";
import { INVOICE_NUMBER_DIGITS, OPEN_STATUSES } from "./invoices.constants.js";

/** The query after parsing, with `limit` defaulted. */
export type ParsedInvoiceQuery = z.output<typeof InvoiceQuery>;

const INVOICE_INCLUDE = {
  lines: { orderBy: { position: "asc" } },
  events: { orderBy: [{ at: "asc" }, { id: "asc" }] },
  bookings: { orderBy: { startsAt: "asc" }, select: { id: true, title: true } },
} satisfies Prisma.InvoiceInclude;

export type InvoiceWithParts = Prisma.InvoiceGetPayload<{ include: typeof INVOICE_INCLUDE }>;

const SELLER_SELECT = {
  name: true,
  cvr: true,
  address: true,
  postalCity: true,
  invoiceEmail: true,
  bankRegNumber: true,
  bankAccountNumber: true,
  invoiceSequence: true,
  invoiceSequenceYear: true,
} satisfies Prisma.OrganizationSelect;

export type SellerOrganization = Prisma.OrganizationGetPayload<{ select: typeof SELLER_SELECT }>;

export interface InvoiceSummaryRow {
  all: number;
  draft: number;
  openCount: number;
  openAmount: number;
  paid: number;
  readyAmount: number;
  readyCount: number;
  overdueAmount: number;
  overdueCount: number;
  paidAmount: number;
  paidCount: number;
}

export interface NewInvoice {
  organizationId: string;
  customerId: string;
  customerName: string;
  year: number;
  issuedOn: Date;
  dueOn: Date;
  paymentTerms: PaymentTerms;
  paymentTermsDays: number;
  reference: string | null;
  orderNumber: string | null;
  note: string;
  seller: InvoiceParty;
  buyer: InvoiceParty;
  subtotal: number;
  vat: number;
  total: number;
  vatRatePercent: number;
  bookingIds: string[];
  lines: InvoiceLineInput[];
}

export interface IssuedInvoice {
  status: InvoiceStatus;
  accountingProvider: Invoice["accountingProvider"];
  booked: boolean;
  sent: boolean;
  events: { kind: InvoiceEventKind; actor: string | null }[];
  /** The customer's contact in the accounting system it was booked in. */
  accountingContact: { provider: AccountingProvider; id: string } | null;
}

function invoiceNumber(year: number, sequence: number): string {
  return `${year}-${String(sequence).padStart(INVOICE_NUMBER_DIGITS, "0")}`;
}

function statusWhere(filter: InvoiceFilter, today: Date): Prisma.InvoiceWhereInput {
  switch (filter) {
    case "draft":
      return { status: "draft" };
    case "paid":
      return { status: "paid" };
    case "sent":
      return { status: { in: [...OPEN_STATUSES] }, dueOn: { gte: today } };
    case "overdue":
      return { status: { in: [...OPEN_STATUSES] }, dueOn: { lt: today } };
  }
}

@Injectable()
export class InvoicesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * One page, newest first, on (organization_id, id DESC), or (organization_id, status, id DESC)
   * with a status tab. Search narrows the same scan.
   */
  list(organizationId: string, query: ParsedInvoiceQuery, today: Date): Promise<Invoice[]> {
    const where: Prisma.InvoiceWhereInput = {
      organizationId,
      ...(query.status && statusWhere(query.status, today)),
    };
    if (query.cursor) where.id = { lt: query.cursor };
    if (query.customerId) where.customerId = query.customerId;
    if (query.search) {
      where.OR = [
        { number: { contains: query.search, mode: "insensitive" } },
        { customerName: { contains: query.search, mode: "insensitive" } },
      ];
    }
    return this.prisma.invoice.findMany({
      where,
      orderBy: { id: "desc" },
      take: query.limit + 1,
    });
  }

  /**
   * The list's key figures in one round trip. Tab counts and the open total are the
   * organization's counters; only what depends on the clock is summed, each over a narrow
   * partial index: ready bookings (bookings_ready_to_invoice_idx, its predicate repeated
   * literally so the planner uses it), overdue invoices (invoices_open_due_idx) and this
   * month's payments (invoices_paid_at_idx).
   */
  async summary(organizationId: string): Promise<InvoiceSummaryRow> {
    const [row] = await this.prisma.$queryRaw<[InvoiceSummaryRow]>`
      WITH today AS (
        SELECT
          (now() AT TIME ZONE ${BOOKING_TIME_ZONE})::date AS day,
          date_trunc('month', now() AT TIME ZONE ${BOOKING_TIME_ZONE})
            AT TIME ZONE ${BOOKING_TIME_ZONE} AS month_start
      ),
      ready AS (
        SELECT coalesce(sum(b.total), 0)::int AS amount, count(*)::int AS count
        FROM bookings b
        WHERE b.organization_id = ${organizationId}::uuid
          AND b.invoice_id IS NULL
          AND b.customer_id IS NOT NULL
          AND b.status IN ('confirmed', 'awaiting_payment')
          AND b.ends_at < now()
      ),
      overdue AS (
        SELECT coalesce(sum(i.total), 0)::int AS amount, count(*)::int AS count
        FROM invoices i, today
        WHERE i.organization_id = ${organizationId}::uuid
          AND i.status IN ('booked', 'sent')
          AND i.due_on < today.day
      ),
      paid AS (
        SELECT coalesce(sum(i.total), 0)::int AS amount, count(*)::int AS count
        FROM invoices i, today
        WHERE i.organization_id = ${organizationId}::uuid
          AND i.status = 'paid'
          AND i.paid_at >= today.month_start
      )
      SELECT
        o.invoice_count AS "all",
        o.draft_invoice_count AS draft,
        o.open_invoice_count AS "openCount",
        o.open_invoice_total AS "openAmount",
        o.paid_invoice_count AS paid,
        ready.amount AS "readyAmount",
        ready.count AS "readyCount",
        overdue.amount AS "overdueAmount",
        overdue.count AS "overdueCount",
        paid.amount AS "paidAmount",
        paid.count AS "paidCount"
      FROM organizations o, ready, overdue, paid
      WHERE o.id = ${organizationId}::uuid
    `;
    return row;
  }

  organization(organizationId: string): Promise<SellerOrganization> {
    return this.prisma.organization.findUniqueOrThrow({
      where: { id: organizationId },
      select: SELLER_SELECT,
    });
  }

  customer(organizationId: string, id: string) {
    return this.prisma.customer.findUnique({
      where: { id, organizationId },
      select: { id: true, name: true, email: true, address: true, postalCity: true, cvr: true },
    });
  }

  customerContact(customerId: string) {
    return this.prisma.customer.findUniqueOrThrow({
      where: { id: customerId },
      select: { accountingProvider: true, accountingId: true },
    });
  }

  /**
   * The customer's ended, uninvoiced bookings, served by bookings_ready_to_invoice_idx; when
   * editing a draft, its own bookings too.
   */
  readyBookings(organizationId: string, customerId: string, invoiceId: string | null) {
    return this.prisma.booking.findMany({
      where: {
        organizationId,
        customerId,
        status: { in: [...INVOICEABLE_STATUSES] },
        endsAt: { lt: new Date() },
        OR: invoiceId ? [{ invoiceId: null }, { invoiceId }] : [{ invoiceId: null }],
      },
      orderBy: { startsAt: "asc" },
      select: {
        id: true,
        title: true,
        startsAt: true,
        endsAt: true,
        subtotal: true,
        total: true,
        vatRatePercent: true,
        lines: {
          orderBy: { position: "asc" },
          select: { quantity: true, product: { select: { name: true } } },
        },
      },
    });
  }

  find(organizationId: string, id: string): Promise<InvoiceWithParts | null> {
    return this.prisma.invoice.findUnique({
      where: { id, organizationId },
      include: INVOICE_INCLUDE,
    });
  }

  /**
   * Hands out the next number, counts the draft, writes it with its lines and links the
   * bookings, all in one transaction. A booking that is not the customer's, not ended or
   * already invoiced fails it.
   */
  createDraft(draft: NewInvoice): Promise<string> {
    return this.prisma.$transaction(async (tx) => {
      const [counter] = await tx.$queryRaw<[{ sequence: number }]>`
        UPDATE organizations
        SET invoice_sequence = CASE
              WHEN invoice_sequence_year = ${draft.year}::int THEN invoice_sequence + 1
              ELSE 1
            END,
            invoice_sequence_year = ${draft.year}::int,
            invoice_count = invoice_count + 1,
            draft_invoice_count = draft_invoice_count + 1
        WHERE id = ${draft.organizationId}::uuid
        RETURNING invoice_sequence AS sequence
      `;

      const invoice = await tx.invoice.create({
        data: {
          organizationId: draft.organizationId,
          customerId: draft.customerId,
          number: invoiceNumber(draft.year, counter.sequence),
          issuedOn: draft.issuedOn,
          dueOn: draft.dueOn,
          paymentTerms: draft.paymentTerms,
          paymentTermsDays: draft.paymentTermsDays,
          reference: draft.reference,
          orderNumber: draft.orderNumber,
          note: draft.note,
          customerName: draft.customerName,
          seller: draft.seller,
          buyer: draft.buyer,
          subtotal: draft.subtotal,
          vat: draft.vat,
          total: draft.total,
          vatRatePercent: draft.vatRatePercent,
          lines: {
            create: draft.lines.map((line, position) => ({
              bookingId: line.bookingId,
              position,
              description: line.description,
              quantity: line.quantity,
              unit: line.unit,
              unitPrice: line.unitPrice,
              amount: invoiceLineAmount(line),
              vatRatePercent: line.vatRatePercent,
            })),
          },
          events: { create: { kind: "created" } },
        },
        select: { id: true },
      });

      if (draft.bookingIds.length > 0) {
        const { count } = await tx.booking.updateMany({
          where: {
            id: { in: draft.bookingIds },
            organizationId: draft.organizationId,
            customerId: draft.customerId,
            invoiceId: null,
            status: { in: [...INVOICEABLE_STATUSES] },
            endsAt: { lt: new Date() },
          },
          data: { invoiceId: invoice.id },
        });
        if (count !== draft.bookingIds.length) {
          throw new BadRequestException("booking_not_ready");
        }
      }

      return invoice.id;
    });
  }

  /**
   * Issues a draft and moves the customer's and the organization's counters in the same
   * transaction. The status guard makes a second send a conflict, not a double count.
   */
  issue(
    invoice: Pick<Invoice, "id" | "organizationId" | "customerId" | "total">,
    issued: IssuedInvoice,
  ): Promise<void> {
    const now = new Date();
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.invoice.updateMany({
        where: { id: invoice.id, status: "draft" },
        data: {
          status: issued.status,
          accountingProvider: issued.accountingProvider,
          bookedAt: issued.booked ? now : null,
          sentAt: issued.sent ? now : null,
        },
      });
      if (count === 0) throw new ConflictException("invoice_not_draft");

      await tx.customer.update({
        where: { id: invoice.customerId },
        data: {
          revenue: { increment: invoice.total },
          openInvoicesTotal: { increment: invoice.total },
          ...(issued.accountingContact && {
            accountingProvider: issued.accountingContact.provider,
            accountingId: issued.accountingContact.id,
          }),
        },
      });
      await tx.organization.update({
        where: { id: invoice.organizationId },
        data: {
          draftInvoiceCount: { decrement: 1 },
          openInvoiceCount: { increment: 1 },
          openInvoiceTotal: { increment: invoice.total },
        },
      });
      await tx.invoiceEvent.createMany({
        data: issued.events.map((event) => ({ invoiceId: invoice.id, at: now, ...event })),
      });
    });
  }
}
