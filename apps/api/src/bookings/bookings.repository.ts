import {
  BOOKING_PERIOD_DAYS_MAX,
  BOOKING_TIME_ZONE,
  type BookingStatus,
  type QuoteLine,
} from "@kept/contracts";
import { Prisma, uuidv7 } from "@kept/db";
import { ConflictException, Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";

/** A line as the booking queries return it: timestamps arrive as JSON strings. */
export interface LineRow {
  name: string;
  typeName: string;
  quantity: number;
  startsAt: string;
  endsAt: string;
  conflict: boolean;
}

/** A booking in the overview, with its lines and whether it collides or is overdue. */
export interface PeriodRow {
  id: string;
  number: number | null;
  title: string;
  status: BookingStatus;
  startsAt: Date;
  endsAt: Date;
  products: LineRow[];
  conflict: boolean;
  overdue: boolean;
}

/** A booking for today's cards, with the bounds of today in the booking time zone. */
export interface TodayRow extends PeriodRow {
  dayStart: Date;
  dayEnd: Date;
}

export interface DetailRow extends PeriodRow {
  returnable: boolean;
  returnedAt: Date | null;
  total: number;
  internalNote: string;
  invoiceId: string | null;
  customerId: string | null;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
}

/** A line asked for, with the product's price, stock and room in its period. */
export interface QuoteRow {
  position: number;
  productId: string;
  name: string;
  prices: Prisma.JsonValue;
  vatClass: "standard" | "exempt";
  stock: number;
  rentalMode: "hourly" | "daily" | "loan";
  minRentalDays: number;
  quantity: number;
  startsAt: Date;
  endsAt: Date;
  blockedTo: Date;
  available: number;
  busyTitle: string | null;
  busyEndsAt: Date | null;
  freeFrom: Date | null;
  alternativeId: string | null;
  alternativeName: string | null;
}

export interface WantedLine {
  productId: string;
  quantity: number;
  startsAt: string;
  endsAt: string;
}

export interface NewBookingLine {
  productId: string;
  quantity: number;
  startsAt: Date;
  endsAt: Date;
  blockedTo: Date;
  priceLines: QuoteLine[];
  total: number;
}

export interface NewBookingRow {
  organizationId: string;
  customerId: string;
  title: string;
  status: BookingStatus;
  startsAt: Date;
  endsAt: Date;
  returnable: boolean;
  subtotal: number;
  vat: number;
  total: number;
  vatRatePercent: number;
  internalNote: string;
  lines: NewBookingLine[];
}

/** A rental whose end has passed without the products coming back; reads the row as `b`. */
const OVERDUE = Prisma.sql`(b.returnable AND b.returned_at IS NULL AND b.ends_at < now())`;

/** Bookings that take stock; reads the booking as `ob`. */
const HELD = Prisma.sql`ob.status IN ('confirmed', 'awaiting_payment', 'requested')`;

/** Bookings that show in the overview, linked calendar events included; reads it as `ob`. */
const SHOWN = Prisma.sql`ob.status <> 'cancelled'`;

/**
 * The most units of `product` out at one moment within `range`, counting the lines of the
 * bookings `counted` keeps. The most is reached where a line starts, or where the range starts;
 * the lines come from the GiST index on booking_lines (product_id, blocked).
 */
function peakUnits(product: Prisma.Sql, range: Prisma.Sql, counted: Prisma.Sql): Prisma.Sql {
  return Prisma.sql`(
    SELECT coalesce(max(load.units), 0)::int
    FROM (
      SELECT greatest(lower(edge.blocked), lower(${range})) AS moment
      FROM booking_lines edge
      JOIN bookings ob ON ob.id = edge.booking_id
      WHERE edge.product_id = ${product} AND edge.blocked && ${range} AND ${counted}
    ) moments
    CROSS JOIN LATERAL (
      SELECT sum(other.quantity) AS units
      FROM booking_lines other
      JOIN bookings ob ON ob.id = other.booking_id
      WHERE other.product_id = ${product} AND other.blocked @> moments.moment AND ${counted}
    ) load
  )`;
}

/**
 * The lines of the booking `b` as JSON in their order, each with whether it collides, and
 * whether any does. A line collides when, with linked calendar events counted, more units are
 * out at one moment than the product has.
 */
const LINES = Prisma.sql`
  CROSS JOIN LATERAL (
    SELECT
      json_agg(
        json_build_object(
          'name', p.name,
          'typeName', rt.name,
          'quantity', l.quantity,
          'startsAt', l.starts_at,
          'endsAt', l.ends_at,
          'conflict', line.conflict
        )
        ORDER BY l.position
      ) AS products,
      coalesce(bool_or(line.conflict), false) AS conflict
    FROM booking_lines l
    JOIN products p ON p.id = l.product_id
    JOIN resource_types rt ON rt.id = p.resource_type_id
    CROSS JOIN LATERAL (
      SELECT ${peakUnits(Prisma.sql`l.product_id`, Prisma.sql`l.blocked`, SHOWN)} > p.stock AS conflict
    ) line
    WHERE l.booking_id = b.id
  ) lines
`;

const BOOKING_COLUMNS = Prisma.sql`
  b.id,
  b.number,
  b.title,
  b.status::text AS status,
  b.starts_at AS "startsAt",
  b.ends_at AS "endsAt",
  lines.products,
  lines.conflict,
  ${OVERDUE} AS overdue
`;

@Injectable()
export class BookingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * The bookings that overlap the days `from` to `to`, by when they start, in one query from
   * the GiST index on (organization_id, tstzrange(starts_at, ends_at)). When the period holds
   * today, overdue rentals come too, from the partial index on rentals still out.
   */
  period(organizationId: string, from: string, to: string): Promise<PeriodRow[]> {
    return this.prisma.$queryRaw<PeriodRow[]>`
      WITH bounds AS (
        SELECT
          (${from}::date::timestamp AT TIME ZONE ${BOOKING_TIME_ZONE}) AS period_start,
          ((${to}::date + 1)::timestamp AT TIME ZONE ${BOOKING_TIME_ZONE}) AS period_end
      )
      SELECT ${BOOKING_COLUMNS}
      FROM bookings b
      CROSS JOIN bounds
      ${LINES}
      WHERE b.organization_id = ${organizationId}::uuid
        AND b.status <> 'cancelled'
        AND (
          tstzrange(b.starts_at, b.ends_at) && tstzrange(bounds.period_start, bounds.period_end)
          OR (now() >= bounds.period_start AND now() < bounds.period_end AND ${OVERDUE})
        )
      ORDER BY b.starts_at, b.id
    `;
  }

  /**
   * Today's hand-outs and returns, overdue rentals, and the coming bookings that collide, in
   * one query. Coming bookings are looked for as far ahead as the overview reaches.
   */
  today(organizationId: string, date: string): Promise<TodayRow[]> {
    return this.prisma.$queryRaw<TodayRow[]>`
      WITH bounds AS (
        SELECT
          (${date}::date::timestamp AT TIME ZONE ${BOOKING_TIME_ZONE}) AS day_start,
          ((${date}::date + 1)::timestamp AT TIME ZONE ${BOOKING_TIME_ZONE}) AS day_end,
          ((${date}::date + ${BOOKING_PERIOD_DAYS_MAX}::int)::timestamp
            AT TIME ZONE ${BOOKING_TIME_ZONE}) AS horizon
      )
      SELECT
        ${BOOKING_COLUMNS},
        bounds.day_start AS "dayStart",
        bounds.day_end AS "dayEnd"
      FROM bookings b
      CROSS JOIN bounds
      ${LINES}
      WHERE b.organization_id = ${organizationId}::uuid
        AND b.status NOT IN ('cancelled', 'linked')
        AND (
          tstzrange(b.starts_at, b.ends_at) && tstzrange(bounds.day_start, bounds.horizon)
          OR ${OVERDUE}
        )
      ORDER BY b.starts_at
    `;
  }

  /** One booking that isn't cancelled, with its lines and customer, in one query. */
  async detail(organizationId: string, id: string): Promise<DetailRow | null> {
    const [row] = await this.prisma.$queryRaw<DetailRow[]>`
      SELECT
        ${BOOKING_COLUMNS},
        b.returnable,
        b.returned_at AS "returnedAt",
        b.total,
        b.internal_note AS "internalNote",
        b.invoice_id AS "invoiceId",
        c.id AS "customerId",
        c.name AS "customerName",
        c.email::text AS "customerEmail",
        c.phone AS "customerPhone"
      FROM bookings b
      ${LINES}
      LEFT JOIN customers c ON c.id = b.customer_id
      WHERE b.id = ${id}::uuid
        AND b.organization_id = ${organizationId}::uuid
        AND b.status <> 'cancelled'
    `;
    return row ?? null;
  }

  /**
   * Each wanted line with its product's price and stock, and how many units are free for the
   * whole period with the type's turnaround, in one query. When too few are free: the booking
   * that holds them, when all are back, and another product of the type with room. A product
   * that isn't the organization's has no row.
   */
  quote(organizationId: string, lines: WantedLine[]): Promise<QuoteRow[]> {
    const want = Prisma.sql`tstzrange(w.starts_at, w.ends_at + make_interval(mins => rt.turnaround_minutes))`;
    return this.prisma.$queryRaw<QuoteRow[]>`
      WITH wanted AS (
        SELECT *
        FROM unnest(
          ${lines.map((line) => line.productId)}::uuid[],
          ${lines.map((line) => line.quantity)}::int[],
          ${lines.map((line) => line.startsAt)}::timestamptz[],
          ${lines.map((line) => line.endsAt)}::timestamptz[]
        ) WITH ORDINALITY AS w(product_id, quantity, starts_at, ends_at, position)
      )
      SELECT
        (w.position - 1)::int AS position,
        p.id AS "productId",
        p.name,
        p.prices,
        p.vat_class::text AS "vatClass",
        p.stock,
        rt.rental_mode::text AS "rentalMode",
        rt.min_rental_days AS "minRentalDays",
        w.quantity,
        w.starts_at AS "startsAt",
        w.ends_at AS "endsAt",
        upper(${want}) AS "blockedTo",
        room.available,
        busy.title AS "busyTitle",
        busy.ends_at AS "busyEndsAt",
        busy.free_from AS "freeFrom",
        alternative.id AS "alternativeId",
        alternative.name AS "alternativeName"
      FROM wanted w
      JOIN products p ON p.id = w.product_id AND p.organization_id = ${organizationId}::uuid
      JOIN resource_types rt ON rt.id = p.resource_type_id
      CROSS JOIN LATERAL (
        SELECT p.stock - ${peakUnits(Prisma.sql`p.id`, want, HELD)} AS available
      ) room
      LEFT JOIN LATERAL (
        SELECT
          (array_agg(ob.title ORDER BY edge.starts_at))[1] AS title,
          (array_agg(edge.ends_at ORDER BY edge.starts_at))[1] AS ends_at,
          max(upper(edge.blocked)) AS free_from
        FROM booking_lines edge
        JOIN bookings ob ON ob.id = edge.booking_id
        WHERE room.available < w.quantity
          AND edge.product_id = p.id
          AND edge.blocked && ${want}
          AND ${HELD}
        HAVING count(*) > 0
      ) busy ON true
      LEFT JOIN LATERAL (
        SELECT other_product.id, other_product.name
        FROM products other_product
        WHERE room.available < w.quantity
          AND other_product.resource_type_id = p.resource_type_id
          AND other_product.id <> p.id
          AND other_product.status <> 'draft'
          AND other_product.stock
            - ${peakUnits(Prisma.sql`other_product.id`, want, HELD)} >= w.quantity
        ORDER BY other_product.name
        LIMIT 1
      ) alternative ON true
      ORDER BY w.position
    `;
  }

  /** False when the booking was returned or cancelled in the meantime. */
  async markReturned(id: string): Promise<boolean> {
    const returned = await this.prisma.$executeRaw`
      UPDATE bookings
      SET returned_at = now(), updated_at = now()
      WHERE id = ${id}::uuid AND returned_at IS NULL AND status <> 'cancelled'
    `;
    return returned > 0;
  }

  /**
   * Cancels the booking and takes it off the customer's count in one transaction. False when
   * it was cancelled or invoiced in the meantime.
   */
  cancel(id: string, customerId: string | null): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const cancelled = await tx.$executeRaw`
        UPDATE bookings
        SET status = 'cancelled', cancelled_at = now(), updated_at = now()
        WHERE id = ${id}::uuid AND status <> 'cancelled' AND invoice_id IS NULL
      `;
      if (cancelled === 0) return false;

      if (customerId) {
        await tx.$executeRaw`
          UPDATE customers SET booking_count = booking_count - 1 WHERE id = ${customerId}::uuid
        `;
      }
      return true;
    });
  }

  customer(organizationId: string, id: string) {
    return this.prisma.customer.findUnique({
      where: { id, organizationId },
      select: { id: true, name: true, email: true },
    });
  }

  /**
   * Inserts the booking and its lines and moves the customer's counters in one transaction.
   * The products are locked first, so the units counted after the insert can't change under a
   * concurrent booking; a line that leaves its product short refuses the whole booking.
   */
  create(booking: NewBookingRow): Promise<string> {
    const productIds = [...new Set(booking.lines.map((line) => line.productId))];

    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id FROM products WHERE id = ANY(${productIds}::uuid[]) ORDER BY id FOR UPDATE
      `;

      // Numbers start at 1001, like the ones given to bookings made before there were numbers.
      const [sequence] = await tx.$queryRaw<{ number: number }[]>`
        UPDATE organizations
        SET booking_sequence = greatest(booking_sequence, 1000) + 1
        WHERE id = ${booking.organizationId}::uuid
        RETURNING booking_sequence AS number
      `;

      const id = uuidv7();
      await tx.$executeRaw`
        INSERT INTO bookings (
          id, organization_id, customer_id, number, title, status, starts_at, ends_at,
          returnable, subtotal, vat, total, vat_rate_percent, internal_note, updated_at
        ) VALUES (
          ${id}::uuid, ${booking.organizationId}::uuid, ${booking.customerId}::uuid,
          ${sequence?.number}, ${booking.title}, ${booking.status}::booking_status,
          ${booking.startsAt}, ${booking.endsAt}, ${booking.returnable}, ${booking.subtotal},
          ${booking.vat}, ${booking.total}, ${booking.vatRatePercent}, ${booking.internalNote},
          now()
        )
      `;

      const lines = booking.lines.map(
        (line, position) => Prisma.sql`(
          ${uuidv7()}::uuid, ${id}::uuid, ${line.productId}::uuid, ${position}, ${line.quantity},
          ${line.startsAt}, ${line.endsAt}, tstzrange(${line.startsAt}, ${line.blockedTo}),
          ${JSON.stringify(line.priceLines)}::jsonb, ${line.total}
        )`,
      );
      await tx.$executeRaw`
        INSERT INTO booking_lines (
          id, booking_id, product_id, position, quantity, starts_at, ends_at, blocked,
          price_lines, total
        ) VALUES ${Prisma.join(lines)}
      `;

      const [short] = await tx.$queryRaw<{ position: number }[]>`
        SELECT l.position
        FROM booking_lines l
        JOIN products p ON p.id = l.product_id
        WHERE l.booking_id = ${id}::uuid
          AND ${peakUnits(Prisma.sql`l.product_id`, Prisma.sql`l.blocked`, HELD)} > p.stock
        ORDER BY l.position
        LIMIT 1
      `;
      if (short) throw new ConflictException({ message: "booking_overlap", line: short.position });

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
  }
}
