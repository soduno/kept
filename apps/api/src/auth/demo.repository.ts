import { BOOKING_TIME_ZONE } from "@kept/contracts";
import { Prisma } from "@kept/db";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";
import { ME_INCLUDE, type UserWithMembership } from "./auth.repository.js";
import type { DemoCopy } from "./demo-copy.js";

export interface NewDemoAccount {
  copy: DemoCopy;
  userId: string;
  email: string;
  passwordHash: string;
  expiresAt: Date;
  shiftDays: number;
}

/** A copy is about a thousand rows; inserting them takes longer than Prisma's 5 s default. */
const COPY_TIMEOUT_MS = 30_000;

type Tx = Prisma.TransactionClient;

@Injectable()
export class DemoRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** The copy with its dates moved to sit around today, and an admin user for it. */
  createAccount(account: NewDemoAccount): Promise<UserWithMembership> {
    const { copy } = account;
    const organization = {
      ...copy.organization,
      demo_expires_at: account.expiresAt.toISOString(),
      created_at: new Date().toISOString(),
    };

    return this.prisma.$transaction(
      async (tx) => {
        // Days are added in Copenhagen time, so a booking at 08:00 stays at 08:00 across summer time.
        await tx.$executeRaw`SELECT set_config('TimeZone', ${BOOKING_TIME_ZONE}, true)`;
        await tx.$executeRaw`
          INSERT INTO organizations
          SELECT * FROM jsonb_populate_record(NULL::organizations, ${JSON.stringify(organization)}::jsonb)
        `;
        for (const [table, rows] of copy.tables) {
          if (rows.length === 0) continue;
          // The name comes from DEMO_COPY_TABLES, never from a request.
          const name = Prisma.raw(`"${table}"`);
          await tx.$executeRaw`
            INSERT INTO ${name}
            SELECT * FROM jsonb_populate_recordset(NULL::${name}, ${JSON.stringify(rows)}::jsonb)
          `;
        }
        if (account.shiftDays !== 0) {
          await this.shiftDates(tx, copy.organizationId, account.shiftDays);
        }

        return tx.user.create({
          data: {
            id: account.userId,
            email: account.email,
            passwordHash: account.passwordHash,
            firstName: copy.firstName,
            lastName: copy.lastName,
            activatedAt: new Date(),
            memberships: { create: { organizationId: copy.organizationId, role: "admin" } },
          },
          include: ME_INCLUDE,
        });
      },
      { timeout: COPY_TIMEOUT_MS },
    );
  }

  /**
   * Deletes the demo copies whose time is up, with their users. Bookings, invoices, products and
   * resources go before the organization, since the rows pointing at them don't cascade.
   */
  async deleteExpired(): Promise<void> {
    const organization = { demoExpiresAt: { lte: new Date() } };
    await this.prisma.$transaction([
      this.prisma.user.deleteMany({ where: { memberships: { some: { organization } } } }),
      this.prisma.booking.deleteMany({ where: { organization } }),
      this.prisma.invoice.deleteMany({ where: { organization } }),
      this.prisma.product.deleteMany({ where: { organization } }),
      this.prisma.resource.deleteMany({ where: { organization } }),
      this.prisma.organization.deleteMany({ where: organization }),
    ]);
  }

  /** Moves every date and time in the copy by `days`; the columns follow the schema's. */
  private async shiftDates(tx: Tx, organizationId: string, days: number): Promise<void> {
    const shift = Prisma.sql`make_interval(days => ${days}::int)`;
    const org = Prisma.sql`organization_id = ${organizationId}::uuid`;

    for (const table of ["resource_types", "resources", "products", "customers"]) {
      const name = Prisma.raw(`"${table}"`);
      await tx.$executeRaw`
        UPDATE ${name}
        SET created_at = created_at + ${shift}, updated_at = updated_at + ${shift}
        WHERE ${org}
      `;
    }
    await tx.$executeRaw`
      UPDATE product_categories SET created_at = created_at + ${shift} WHERE ${org}
    `;
    await tx.$executeRaw`
      UPDATE customers SET last_booked_on = last_booked_on + ${days}::int WHERE ${org}
    `;
    await tx.$executeRaw`
      UPDATE invoices
      SET issued_on = issued_on + ${days}::int,
          due_on = due_on + ${days}::int,
          booked_at = booked_at + ${shift},
          sent_at = sent_at + ${shift},
          paid_at = paid_at + ${shift},
          created_at = created_at + ${shift},
          updated_at = updated_at + ${shift}
      WHERE ${org}
    `;
    await tx.$executeRaw`
      UPDATE invoice_events e
      SET at = e.at + ${shift}
      FROM invoices i
      WHERE i.id = e.invoice_id AND i.organization_id = ${organizationId}::uuid
    `;
    await tx.$executeRaw`
      UPDATE bookings
      SET starts_at = starts_at + ${shift},
          ends_at = ends_at + ${shift},
          cancelled_at = cancelled_at + ${shift},
          returned_at = returned_at + ${shift},
          created_at = created_at + ${shift},
          updated_at = updated_at + ${shift}
      WHERE ${org}
    `;
    await tx.$executeRaw`
      UPDATE booking_lines l
      SET starts_at = l.starts_at + ${shift},
          ends_at = l.ends_at + ${shift},
          blocked = tstzrange(lower(l.blocked) + ${shift}, upper(l.blocked) + ${shift}, '[)')
      FROM bookings b
      WHERE b.id = l.booking_id AND b.organization_id = ${organizationId}::uuid
    `;
  }
}
