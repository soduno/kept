import {
  BOOKING_TIME_ZONE,
  type BookingStatus,
  type QuoteLine,
  WORKDAY_END_HOUR,
  WORKDAY_START_HOUR,
} from "@kept/contracts";
import { Prisma, uuidv7 } from "@kept/db";
import { ConflictException, Injectable } from "@nestjs/common";
import { isExclusionViolation } from "../common/prisma-errors.js";
import { PrismaService } from "../infra/prisma.service.js";
import { OVERLAP_CONSTRAINT } from "./bookings.constants.js";

/** One resource and, when it has any, one of its bookings that day; `bookingId` is null without. */
export interface DayRow {
  resourceId: string;
  resourceName: string;
  resourceTypeId: string;
  typeName: string;
  unitMode: "unique" | "stock";
  quantity: number;
  workStart: Date;
  workEnd: Date;
  bookingId: string | null;
  title: string | null;
  status: BookingStatus | null;
  startsAt: Date | null;
  endsAt: Date | null;
  blockedFrom: Date | null;
  blockedTo: Date | null;
  customerId: string | null;
  invoiceId: string | null;
}

export interface NewBookingRow {
  organizationId: string;
  resourceId: string;
  productId: string;
  customerId: string;
  title: string;
  status: BookingStatus;
  startsAt: Date;
  endsAt: Date;
  blockedFrom: Date;
  blockedTo: Date;
  exclusive: boolean;
  participants: number;
  priceLines: QuoteLine[];
  subtotal: number;
  vat: number;
  total: number;
  vatRatePercent: number;
  internalNote: string;
}

const PRODUCT_PRICING = {
  id: true,
  name: true,
  prices: true,
  vatClass: true,
  resources: { select: { resourceId: true } },
  addons: {
    orderBy: { position: "asc" },
    select: { addon: { select: { id: true, name: true, prices: true } } },
  },
} satisfies Prisma.ProductSelect;

export type PricedProduct = Prisma.ProductGetPayload<{ select: typeof PRODUCT_PRICING }>;

@Injectable()
export class BookingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Every active resource of the organization (or of one type) with its bookings on `date`,
   * in one query. The day's bookings come from the GiST index on (resource_id, blocked).
   */
  day(organizationId: string, date: string, resourceTypeId: string | null): Promise<DayRow[]> {
    const typeFilter = resourceTypeId
      ? Prisma.sql`AND r.resource_type_id = ${resourceTypeId}::uuid`
      : Prisma.empty;

    return this.prisma.$queryRaw<DayRow[]>`
      WITH bounds AS (
        SELECT
          (${date}::date::timestamp AT TIME ZONE ${BOOKING_TIME_ZONE}) AS day_start,
          ((${date}::date + 1)::timestamp AT TIME ZONE ${BOOKING_TIME_ZONE}) AS day_end,
          ((${date}::date::timestamp + make_interval(hours => ${WORKDAY_START_HOUR}::int))
            AT TIME ZONE ${BOOKING_TIME_ZONE}) AS work_start,
          ((${date}::date::timestamp + make_interval(hours => ${WORKDAY_END_HOUR}::int))
            AT TIME ZONE ${BOOKING_TIME_ZONE}) AS work_end
      )
      SELECT
        r.id AS "resourceId",
        r.name AS "resourceName",
        r.resource_type_id AS "resourceTypeId",
        rt.name AS "typeName",
        rt.unit_mode::text AS "unitMode",
        r.quantity,
        bounds.work_start AS "workStart",
        bounds.work_end AS "workEnd",
        b.id AS "bookingId",
        b.title,
        b.status::text AS status,
        b.starts_at AS "startsAt",
        b.ends_at AS "endsAt",
        lower(b.blocked) AS "blockedFrom",
        upper(b.blocked) AS "blockedTo",
        b.customer_id AS "customerId",
        b.invoice_id AS "invoiceId"
      FROM resources r
      JOIN resource_types rt ON rt.id = r.resource_type_id
      CROSS JOIN bounds
      LEFT JOIN bookings b
        ON b.resource_id = r.id
        AND b.status <> 'cancelled'
        AND b.blocked && tstzrange(bounds.day_start, bounds.day_end)
        AND b.starts_at < bounds.day_end
        AND b.ends_at > bounds.day_start
      WHERE r.organization_id = ${organizationId}::uuid AND r.active ${typeFilter}
      ORDER BY r.id, b.starts_at
    `;
  }

  resource(organizationId: string, id: string) {
    return this.prisma.resource.findUnique({
      where: { id, organizationId },
      select: {
        id: true,
        active: true,
        quantity: true,
        resourceTypeId: true,
        resourceType: {
          select: {
            turnaroundMinutes: true,
            unitMode: true,
            rentalMode: true,
            minRentalDays: true,
          },
        },
      },
    });
  }

  product(organizationId: string, id: string): Promise<PricedProduct | null> {
    return this.prisma.product.findUnique({
      where: { id, organizationId },
      select: PRODUCT_PRICING,
    });
  }

  customer(organizationId: string, id: string) {
    return this.prisma.customer.findUnique({
      where: { id, organizationId },
      select: { id: true, name: true, email: true },
    });
  }

  /**
   * Inserts the booking and moves the customer's counters in one transaction. On a unique
   * resource the exclusion constraint refuses an overlap; on a stock resource the row lock
   * makes the count of overlapping units safe against a concurrent booking.
   */
  async create(booking: NewBookingRow, stockQuantity: number | null): Promise<string> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        if (stockQuantity !== null) {
          await tx.$queryRaw`SELECT 1 FROM resources WHERE id = ${booking.resourceId}::uuid FOR UPDATE`;
          const [taken] = await tx.$queryRaw<{ units: number }[]>`
            SELECT coalesce(sum(units), 0)::int AS units
            FROM bookings
            WHERE resource_id = ${booking.resourceId}::uuid
              AND status <> 'cancelled'
              AND blocked && tstzrange(${booking.blockedFrom}, ${booking.blockedTo})
          `;
          if ((taken?.units ?? 0) >= stockQuantity) {
            throw new ConflictException("booking_overlap");
          }
        }

        const id = uuidv7();
        await tx.$executeRaw`
          INSERT INTO bookings (
            id, organization_id, resource_id, product_id, customer_id, title, status,
            starts_at, ends_at, blocked, exclusive, participants, price_lines,
            subtotal, vat, total, vat_rate_percent, internal_note, updated_at
          ) VALUES (
            ${id}::uuid, ${booking.organizationId}::uuid, ${booking.resourceId}::uuid,
            ${booking.productId}::uuid, ${booking.customerId}::uuid, ${booking.title},
            ${booking.status}::booking_status, ${booking.startsAt}, ${booking.endsAt},
            tstzrange(${booking.blockedFrom}, ${booking.blockedTo}), ${booking.exclusive},
            ${booking.participants}, ${JSON.stringify(booking.priceLines)}::jsonb,
            ${booking.subtotal}, ${booking.vat}, ${booking.total}, ${booking.vatRatePercent},
            ${booking.internalNote}, now()
          )
        `;

        await tx.$executeRaw`
          UPDATE customers
          SET booking_count = booking_count + 1,
              last_booked_on = greatest(
                last_booked_on,
                (${booking.startsAt}::timestamptz AT TIME ZONE ${BOOKING_TIME_ZONE})::date
              )
          WHERE id = ${booking.customerId}::uuid
        `;

        return id;
      });
    } catch (error) {
      if (isExclusionViolation(error, OVERLAP_CONSTRAINT)) {
        throw new ConflictException("booking_overlap");
      }
      throw error;
    }
  }
}
