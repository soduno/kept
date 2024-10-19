import { BOOKING_TIME_ZONE, type NavigationDto } from "@kept/contracts";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";

@Injectable()
export class NavigationRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * The rail's badges and the next booking in one round trip. Today's and the next booking are
   * ranges on bookings (organization_id, starts_at); ready bookings come from
   * bookings_ready_to_invoice_idx, its predicate repeated literally so the planner uses it.
   */
  async badges(organizationId: string): Promise<NavigationDto> {
    const [row] = await this.prisma.$queryRaw<[NavigationDto]>`
      WITH today AS (
        SELECT
          (date_trunc('day', now() AT TIME ZONE ${BOOKING_TIME_ZONE})
            AT TIME ZONE ${BOOKING_TIME_ZONE}) AS day_start,
          ((date_trunc('day', now() AT TIME ZONE ${BOOKING_TIME_ZONE}) + interval '1 day')
            AT TIME ZONE ${BOOKING_TIME_ZONE}) AS day_end
      )
      SELECT
        (
          SELECT count(*)::int FROM bookings b, today
          WHERE b.organization_id = ${organizationId}::uuid
            AND b.starts_at >= today.day_start
            AND b.starts_at < today.day_end
            AND b.status <> 'cancelled'
        ) AS "bookingsToday",
        (
          SELECT count(*)::int FROM bookings b
          WHERE b.organization_id = ${organizationId}::uuid
            AND b.invoice_id IS NULL
            AND b.customer_id IS NOT NULL
            AND b.status IN ('confirmed', 'awaiting_payment')
            AND b.ends_at < now()
        ) AS "invoicesReady",
        (
          SELECT json_build_object(
            'title', b.title,
            'products', (
              SELECT string_agg(
                CASE WHEN l.quantity > 1 THEN l.quantity || ' × ' || p.name ELSE p.name END,
                ', ' ORDER BY l.position
              )
              FROM booking_lines l
              JOIN products p ON p.id = l.product_id
              WHERE l.booking_id = b.id
            ),
            'startsAt', to_char(b.starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
          )
          FROM bookings b
          WHERE b.organization_id = ${organizationId}::uuid
            AND b.starts_at > now()
            AND b.status <> 'cancelled'
          ORDER BY b.starts_at
          LIMIT 1
        ) AS "nextBooking"
    `;
    return row;
  }
}
