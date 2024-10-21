import { uuidv7 } from "@kept/db";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { PrismaService } from "../../src/infra/prisma.service.js";
import type { TestAccount } from "./sign-up.js";

interface LinkedEvent {
  productId: string;
  title: string;
  startsAt: string;
  endsAt: string;
}

/** Adds a linked calendar event on a product, as a calendar sync does; it may overlap bookings. */
export async function linkEvent(
  app: NestFastifyApplication,
  account: TestAccount,
  event: LinkedEvent,
): Promise<string> {
  const id = uuidv7();
  const prisma = app.get(PrismaService);
  await prisma.$transaction([
    prisma.$executeRaw`
      INSERT INTO bookings (id, organization_id, title, status, starts_at, ends_at, updated_at)
      VALUES (
        ${id}::uuid, ${account.session.user.organization.id}::uuid, ${event.title}, 'linked',
        ${event.startsAt}::timestamptz, ${event.endsAt}::timestamptz, now()
      )
    `,
    prisma.$executeRaw`
      INSERT INTO booking_lines (id, booking_id, product_id, starts_at, ends_at, blocked)
      VALUES (
        ${uuidv7()}::uuid, ${id}::uuid, ${event.productId}::uuid, ${event.startsAt}::timestamptz,
        ${event.endsAt}::timestamptz,
        tstzrange(${event.startsAt}::timestamptz, ${event.endsAt}::timestamptz)
      )
    `,
  ]);
  return id;
}
