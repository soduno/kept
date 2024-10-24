/**
 * Fills the newest activated account in the dev database with demo resource types, products,
 * customers, bookings and invoices. Run again to replace the demo rows with fresh ones around
 * today; the account's own rows are left alone. Never runs against production or kept_test.
 */
import type { Prisma } from "../dist/index.js";
import { createPrismaClient, uuidv7 } from "../dist/index.js";
import {
  BOOKINGS_PER_INVOICE,
  DAYS_AHEAD,
  DAYS_BACK,
  DEMO_CUSTOMERS,
  DEMO_EMAIL_DOMAIN,
  DEMO_EXTERNAL_PREFIX,
  DEMO_TAG,
  DEMO_TYPES,
  type DemoType,
  INVOICE_PLAN,
  INVOICE_TERMS_DAYS,
  LINKED_EVENT,
  type PriceUnit,
  RENTAL_HOUR,
} from "./demo-data.ts";
import { addDays, at, dateKey, isWeekend, shortDate } from "./demo-time.ts";

type Tx = Prisma.TransactionClient;
type BookingStatus = "confirmed" | "awaiting_payment" | "requested" | "cancelled";

interface SeededProduct {
  id: string;
  name: string;
  prices: Partial<Record<PriceUnit, number>>;
  vatClass: "standard" | "exempt";
}

interface SeededBooking {
  id: string;
  customerId: string;
  product: SeededProduct;
  status: BookingStatus;
  startsAt: Date;
  endsAt: Date;
  subtotal: number;
  vatRatePercent: number;
}

const PRICE_UNITS: PriceUnit[] = ["hour", "day", "week", "two_weeks", "month"];
const UNIT_MINUTES: Record<PriceUnit, number> = {
  hour: 60,
  day: 1440,
  week: 10_080,
  two_weeks: 20_160,
  month: 43_200,
};
const UNIT_NAMES: Record<Exclude<PriceUnit, "hour">, [string, string]> = {
  day: ["dag", "dage"],
  week: ["uge", "uger"],
  two_weeks: ["periode à 14 dage", "perioder à 14 dage"],
  month: ["måned", "måneder"],
};
const KRONER = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 });
const HOURS = new Intl.NumberFormat("da-DK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const STANDARD_VAT = 25;
const TRANSACTION_TIMEOUT_MS = 120_000;

/** The demo customers of this run by id; their names title the bookings. */
const DEMO_CUSTOMER_NAMES = new Map<string, string>();

/** The booking's line in its cheapest price unit, as the API prices it. */
function quote(product: SeededProduct, minutes: number) {
  let line = { label: product.name, amount: 0 };
  let priced = false;
  for (const unit of PRICE_UNITS) {
    const price = product.prices[unit];
    if (price === undefined) continue;
    let candidate: { label: string; amount: number };
    if (unit === "hour") {
      const hours = minutes / 60;
      candidate = {
        label: `${product.name} · ${HOURS.format(hours)} t × ${KRONER.format(price / 100)} kr.`,
        amount: Math.round(price * hours),
      };
    } else {
      const count = Math.ceil(minutes / UNIT_MINUTES[unit]);
      const [one, many] = UNIT_NAMES[unit];
      candidate = {
        label: `${product.name} · ${count} ${count === 1 ? one : many} × ${KRONER.format(price / 100)} kr.`,
        amount: price * count,
      };
    }
    if (!priced || candidate.amount < line.amount) line = candidate;
    priced = true;
  }
  const vatRatePercent = product.vatClass === "exempt" ? 0 : STANDARD_VAT;
  const vat = Math.round((line.amount * vatRatePercent) / (100 + vatRatePercent));
  return { lines: [line], total: line.amount, vat, subtotal: line.amount - vat, vatRatePercent };
}

/** The anchor rental and the ones before and after it, a day or more apart, within the window. */
function rentalPeriods(anchor: [number, number], lengths: number[]): [number, number][] {
  const periods: [number, number][] = [anchor];
  let cursor = anchor[0];
  for (let step = 0; ; step += 1) {
    const to = cursor - 1 - (step % 3);
    const from = to - (lengths[step % lengths.length] ?? 1);
    if (from < -DAYS_BACK) break;
    periods.unshift([from, to]);
    cursor = from;
  }
  cursor = anchor[1];
  for (let step = 0; ; step += 1) {
    const from = cursor + 1 + (step % 3);
    const to = from + (lengths[step % lengths.length] ?? 1);
    if (to > DAYS_AHEAD) break;
    periods.push([from, to]);
    cursor = to;
  }
  return periods;
}

/** A type's bookings as [start, end] for its resource at `index`. */
function bookingTimes(type: DemoType, index: number): [Date, Date][] {
  const schedule = type.schedule;
  if (schedule.kind === "rentals") {
    const anchor = schedule.anchors[index] ?? [index * 3, index * 3 + 2];
    return rentalPeriods(anchor, schedule.lengths).map(([from, to]) => [
      at(from, RENTAL_HOUR),
      at(to, RENTAL_HOUR),
    ]);
  }

  const times: [Date, Date][] = [];
  for (let day = -DAYS_BACK; day <= DAYS_AHEAD; day += 1) {
    if (day === 0) {
      for (const [from, to] of schedule.today[index] ?? []) times.push([at(0, from), at(0, to)]);
      continue;
    }
    if (isWeekend(day)) continue;
    const [morning, afternoon] = schedule.pattern;
    const turn = (((day + index) % 6) + 6) % 6;
    if (morning && turn % 3 === 0) times.push([at(day, morning[0]), at(day, morning[1])]);
    if (afternoon && turn % 2 === 0) times.push([at(day, afternoon[0]), at(day, afternoon[1])]);
  }
  return times;
}

function bookingStatus(count: number, startsAt: Date, endsAt: Date, now: Date): BookingStatus {
  if (startsAt > now) {
    if (count % 5 === 0) return "awaiting_payment";
    if (count % 7 === 0) return "requested";
  }
  if (endsAt < now && count % 11 === 0) return "cancelled";
  return "confirmed";
}

/** Removes the demo rows of an earlier run and undoes what they added to the counters. */
async function removeDemo(tx: Tx, organizationId: string) {
  const customers = await tx.customer.findMany({
    where: { organizationId, email: { endsWith: DEMO_EMAIL_DOMAIN } },
    select: { id: true },
  });
  const customerIds = customers.map((customer) => customer.id);
  const invoices = await tx.invoice.findMany({
    where: { organizationId, customerId: { in: customerIds } },
    select: { id: true, status: true, total: true },
  });
  const inStatus = (...statuses: string[]) =>
    invoices.filter((invoice) => statuses.includes(invoice.status));
  const open = inStatus("sent", "booked");

  await tx.organization.update({
    where: { id: organizationId },
    data: {
      customerCount: { decrement: customers.length },
      invoiceCount: { decrement: invoices.length },
      draftInvoiceCount: { decrement: inStatus("draft").length },
      openInvoiceCount: { decrement: open.length },
      openInvoiceTotal: { decrement: open.reduce((sum, invoice) => sum + invoice.total, 0) },
      paidInvoiceCount: { decrement: inStatus("paid").length },
    },
  });
  await tx.invoice.deleteMany({ where: { id: { in: invoices.map((invoice) => invoice.id) } } });

  const products = await tx.product.findMany({
    where: { organizationId, tags: { has: DEMO_TAG } },
    select: { id: true, resourceTypeId: true, resources: { select: { resourceId: true } } },
  });
  const productIds = products.map((product) => product.id);
  const resourceIds = products.flatMap((product) =>
    product.resources.map((link) => link.resourceId),
  );

  await tx.booking.deleteMany({
    where: {
      organizationId,
      OR: [
        { externalId: { startsWith: DEMO_EXTERNAL_PREFIX } },
        { lines: { some: { productId: { in: productIds } } } },
        { customerId: { in: customerIds } },
      ],
    },
  });
  await tx.product.deleteMany({ where: { id: { in: productIds } } });
  await tx.resource.deleteMany({ where: { id: { in: resourceIds } } });
  for (const product of products) {
    await tx.resourceType.update({
      where: { id: product.resourceTypeId },
      data: { resourceCount: { decrement: product.resources.length } },
    });
  }
  await tx.customer.deleteMany({ where: { id: { in: customerIds } } });
}

/**
 * The demo type by name: a new one, or the account's own with the demo fields added. A type
 * still without fields (one picked at sign-up) takes the demo rules too.
 */
async function demoType(tx: Tx, organizationId: string, type: DemoType): Promise<string> {
  const rules = {
    rentalMode: type.rentalMode,
    priceUnits: type.priceUnits,
    defaultDurationMinutes: type.defaultDurationMinutes,
    minRentalDays: type.minRentalDays,
    deposit: type.deposit,
    turnaroundMinutes: type.turnaroundMinutes,
  };
  const existing = await tx.resourceType.findFirst({
    where: { organizationId, name: type.name },
    select: { id: true, attributes: true, priceUnits: true },
  });
  if (!existing) {
    const created = await tx.resourceType.create({
      data: { organizationId, name: type.name, attributes: type.fields, ...rules },
      select: { id: true },
    });
    return created.id;
  }

  const fields = Array.isArray(existing.attributes) ? existing.attributes : [];
  if (fields.length === 0) {
    await tx.resourceType.update({
      where: { id: existing.id },
      data: { attributes: type.fields, ...rules },
    });
    return existing.id;
  }
  const keys = new Set(
    fields.map((definition) =>
      typeof definition === "object" && definition && "key" in definition ? definition.key : null,
    ),
  );
  await tx.resourceType.update({
    where: { id: existing.id },
    data: {
      attributes: [...fields, ...type.fields.filter((definition) => !keys.has(definition.key))],
      priceUnits: [...new Set([...existing.priceUnits, ...type.priceUnits])],
    },
  });
  return existing.id;
}

async function seedProducts(tx: Tx, organizationId: string, type: DemoType) {
  const resourceTypeId = await demoType(tx, organizationId, type);
  const nameKey = type.fields.find((definition) => definition.kind === "text")?.key ?? "";
  const products: SeededProduct[] = [];

  for (const product of type.products) {
    const name = String(product.values[nameKey] ?? type.name);
    const resource = await tx.resource.create({
      data: { organizationId, resourceTypeId, name },
      select: { id: true },
    });
    const created = await tx.product.create({
      data: {
        organizationId,
        resourceTypeId,
        name,
        attributes: product.values,
        prices: product.prices,
        vatClass: type.vatClass,
        status: "published",
        tags: [DEMO_TAG],
        resources: { create: { resourceId: resource.id } },
      },
      select: { id: true },
    });
    products.push({ id: created.id, name, prices: product.prices, vatClass: type.vatClass });
  }
  await tx.resourceType.update({
    where: { id: resourceTypeId },
    data: { resourceCount: { increment: products.length } },
  });
  return products;
}

/** One unit of the product for the booking, away until `blockedTo`. */
async function insertLine(
  tx: Tx,
  bookingId: string,
  productId: string,
  startsAt: Date,
  endsAt: Date,
  blockedTo: Date,
  price: { priceLines: { label: string; amount: number }[]; total: number },
) {
  await tx.$executeRaw`
    INSERT INTO booking_lines (
      id, booking_id, product_id, starts_at, ends_at, blocked, price_lines, total
    ) VALUES (
      ${uuidv7()}::uuid, ${bookingId}::uuid, ${productId}::uuid, ${startsAt}, ${endsAt},
      tstzrange(${startsAt}, ${blockedTo}), ${JSON.stringify(price.priceLines)}::jsonb,
      ${price.total}
    )
  `;
}

async function insertBooking(
  tx: Tx,
  organizationId: string,
  booking: SeededBooking,
  type: DemoType,
  externalId: string,
  now: Date,
) {
  const minutes = (booking.endsAt.getTime() - booking.startsAt.getTime()) / 60_000;
  const priced = quote(booking.product, minutes);
  const blockedTo = new Date(booking.endsAt.getTime() + type.turnaroundMinutes * 60_000);
  const cancelledAt = booking.status === "cancelled" ? booking.startsAt : null;
  const customer = DEMO_CUSTOMER_NAMES.get(booking.customerId) ?? "";
  const returnable = type.rentalMode !== "hourly";
  // Rentals that are over came back on time, so the demo starts with nothing overdue.
  const returnedAt = returnable && booking.endsAt < now ? booking.endsAt : null;

  await tx.$executeRaw`
    WITH sequence AS (
      UPDATE organizations
      SET booking_sequence = greatest(booking_sequence, 1000) + 1
      WHERE id = ${organizationId}::uuid
      RETURNING booking_sequence
    )
    INSERT INTO bookings (
      id, organization_id, customer_id, number, title, status, starts_at, ends_at, returnable,
      returned_at, subtotal, vat, total, vat_rate_percent, external_id, cancelled_at, updated_at
    )
    SELECT
      ${booking.id}::uuid, ${organizationId}::uuid, ${booking.customerId}::uuid,
      sequence.booking_sequence, ${customer}, ${booking.status}::booking_status,
      ${booking.startsAt}, ${booking.endsAt}, ${returnable}, ${returnedAt}, ${priced.subtotal},
      ${priced.vat}, ${priced.total}, ${priced.vatRatePercent}, ${externalId}, ${cancelledAt}, now()
    FROM sequence
  `;
  await insertLine(
    tx,
    booking.id,
    booking.product.id,
    booking.startsAt,
    booking.endsAt,
    blockedTo,
    {
      priceLines: priced.lines,
      total: priced.total,
    },
  );
  booking.subtotal = priced.subtotal;
  booking.vatRatePercent = priced.vatRatePercent;
}

async function seedCustomers(tx: Tx, organizationId: string) {
  const ids: string[] = [];
  for (const customer of DEMO_CUSTOMERS) {
    const created = await tx.customer.create({
      data: { organizationId, ...customer },
      select: { id: true },
    });
    ids.push(created.id);
    DEMO_CUSTOMER_NAMES.set(created.id, customer.name);
  }
  await tx.organization.update({
    where: { id: organizationId },
    data: { customerCount: { increment: ids.length } },
  });
  return ids;
}

async function seedBookings(
  tx: Tx,
  organizationId: string,
  customerIds: string[],
  productsByType: Map<DemoType, SeededProduct[]>,
  now: Date,
) {
  const bookings: SeededBooking[] = [];
  for (const [type, products] of productsByType) {
    for (const [index, product] of products.entries()) {
      for (const [startsAt, endsAt] of bookingTimes(type, index)) {
        const count = bookings.length + 1;
        const booking: SeededBooking = {
          id: uuidv7(startsAt.getTime()),
          customerId: customerIds[count % customerIds.length] ?? "",
          product,
          status: bookingStatus(count, startsAt, endsAt, now),
          startsAt,
          endsAt,
          subtotal: 0,
          vatRatePercent: STANDARD_VAT,
        };
        await insertBooking(
          tx,
          organizationId,
          booking,
          type,
          `${DEMO_EXTERNAL_PREFIX}${count}`,
          now,
        );
        bookings.push(booking);
      }
    }
  }

  const room = productsByType.get(DEMO_TYPES[0] as DemoType)?.[0];
  if (room) {
    const id = uuidv7();
    const startsAt = at(0, LINKED_EVENT.from);
    const endsAt = at(0, LINKED_EVENT.to);
    await tx.$executeRaw`
      INSERT INTO bookings (
        id, organization_id, title, status, starts_at, ends_at, external_id, updated_at
      ) VALUES (
        ${id}::uuid, ${organizationId}::uuid, ${LINKED_EVENT.title}, 'linked'::booking_status,
        ${startsAt}, ${endsAt}, ${`${DEMO_EXTERNAL_PREFIX}linked`}, now()
      )
    `;
    await insertLine(tx, id, room.id, startsAt, endsAt, endsAt, { priceLines: [], total: 0 });
  }

  for (const customerId of customerIds) {
    const own = bookings.filter((b) => b.customerId === customerId && b.status !== "cancelled");
    const last = own.reduce<Date | null>(
      (latest, booking) => (!latest || booking.startsAt > latest ? booking.startsAt : latest),
      null,
    );
    await tx.customer.update({
      where: { id: customerId },
      data: {
        bookingCount: own.length,
        lastBookedOn: last && new Date(`${dateKey(last)}T00:00:00Z`),
      },
    });
  }
  return bookings;
}

/** Invoices for the oldest ended bookings of each customer, in every status. */
async function seedInvoices(tx: Tx, organizationId: string, bookings: SeededBooking[], now: Date) {
  const organization = await tx.organization.findUniqueOrThrow({
    where: { id: organizationId },
    select: { name: true, cvr: true, address: true, postalCity: true, invoiceEmail: true },
  });
  const seller = {
    name: organization.name,
    attention: null,
    addressLines: [organization.address, organization.postalCity].filter(Boolean),
    vatNumber: organization.cvr,
    email: organization.invoiceEmail,
  };
  const today = dateKey(now);

  // Every other customer is invoiced for their latest bookings, so some invoices are recent.
  const groups = [...DEMO_CUSTOMER_NAMES.keys()]
    .map((customerId, index) =>
      bookings
        .filter(
          (booking) =>
            booking.customerId === customerId &&
            booking.endsAt < now &&
            (booking.status === "confirmed" || booking.status === "awaiting_payment"),
        )
        .sort((first, second) => first.startsAt.getTime() - second.startsAt.getTime())
        .slice(...(index % 2 === 0 ? [0, BOOKINGS_PER_INVOICE] : [-BOOKINGS_PER_INVOICE])),
    )
    .filter((group) => group.length > 0)
    .sort(
      (first, second) =>
        (first.at(-1)?.endsAt ?? now).getTime() - (second.at(-1)?.endsAt ?? now).getTime(),
    );

  const statuses: string[] = [];
  for (const [index, status] of INVOICE_PLAN.entries()) {
    const group = groups[index];
    if (!group) break;
    const customerId = group[0]?.customerId ?? "";
    const customer = await tx.customer.findUniqueOrThrow({
      where: { id: customerId },
      select: { name: true, email: true, address: true, postalCity: true, cvr: true },
    });
    const lastEnd = group.at(-1)?.endsAt ?? now;
    const issuedKey = [addDays(dateKey(lastEnd), 1), today].sort()[0] ?? today;
    const dueKey = addDays(issuedKey, INVOICE_TERMS_DAYS);
    const issuedAt = new Date(`${issuedKey}T09:00:00Z`);

    const lines = group.map((booking, position) => ({
      bookingId: booking.id,
      position,
      description: `${booking.product.name} · ${shortDate(booking.startsAt)}`,
      quantity: 1,
      unit: "stk.",
      unitPrice: booking.subtotal,
      amount: booking.subtotal,
      vatRatePercent: booking.vatRatePercent,
    }));
    const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
    const vat = lines.reduce(
      (sum, line) => sum + Math.round((line.amount * line.vatRatePercent) / 100),
      0,
    );
    const total = subtotal + vat;
    const year = Number(issuedKey.slice(0, 4));

    const [counter] = await tx.$queryRaw<[{ sequence: number }]>`
      UPDATE organizations
      SET invoice_sequence = CASE
            WHEN invoice_sequence_year = ${year}::int THEN invoice_sequence + 1
            ELSE 1
          END,
          invoice_sequence_year = ${year}::int,
          invoice_count = invoice_count + 1,
          draft_invoice_count = draft_invoice_count + ${status === "draft" ? 1 : 0}::int,
          open_invoice_count = open_invoice_count + ${status === "sent" ? 1 : 0}::int,
          open_invoice_total = open_invoice_total + ${status === "sent" ? total : 0}::int,
          paid_invoice_count = paid_invoice_count + ${status === "paid" ? 1 : 0}::int
      WHERE id = ${organizationId}::uuid
      RETURNING invoice_sequence AS sequence
    `;

    const paidAt =
      status === "paid"
        ? new Date(Math.min(Date.parse(`${dueKey}T10:00:00Z`) - 86_400_000, now.getTime()))
        : null;
    const events =
      status === "draft"
        ? [{ kind: "created" as const, at: issuedAt }]
        : [
            { kind: "created" as const, at: issuedAt },
            { kind: "sent" as const, at: issuedAt },
            ...(paidAt ? [{ kind: "paid" as const, at: paidAt }] : []),
          ];

    const invoice = await tx.invoice.create({
      data: {
        organizationId,
        customerId,
        number: `${year}-${String(counter.sequence).padStart(4, "0")}`,
        status: status === "draft" ? "draft" : status === "paid" ? "paid" : "sent",
        issuedOn: new Date(`${issuedKey}T00:00:00Z`),
        dueOn: new Date(`${dueKey}T00:00:00Z`),
        paymentTerms: "net_8",
        paymentTermsDays: INVOICE_TERMS_DAYS,
        customerName: customer.name,
        seller,
        buyer: {
          name: customer.name,
          attention: null,
          addressLines: [customer.address, customer.postalCity].filter(Boolean),
          vatNumber: customer.cvr,
          email: customer.email,
        },
        subtotal,
        vat,
        total,
        vatRatePercent: lines.every((line) => line.vatRatePercent === 0) ? 0 : STANDARD_VAT,
        sentAt: status === "draft" ? null : issuedAt,
        paidAt,
        lines: { create: lines },
        events: { create: events },
      },
      select: { id: true },
    });
    await tx.booking.updateMany({
      where: { id: { in: group.map((booking) => booking.id) } },
      data: { invoiceId: invoice.id },
    });
    if (status !== "draft") {
      await tx.customer.update({
        where: { id: customerId },
        data: {
          revenue: { increment: total },
          openInvoicesTotal: { increment: status === "sent" ? total : 0 },
        },
      });
    }
    statuses.push(status === "sent" && dueKey < today ? "forfalden" : status);
  }
  return statuses;
}

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("seed-demo runs in development only");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (new URL(url).pathname.endsWith("_test"))
    throw new Error("seed-demo never touches a test database");

  const prisma = createPrismaClient(url, 2);
  try {
    const user = await prisma.user.findFirst({
      where: { activatedAt: { not: null } },
      orderBy: { createdAt: "desc" },
      select: { memberships: { select: { organization: { select: { id: true, name: true } } } } },
    });
    const organization = user?.memberships[0]?.organization;
    if (!organization) throw new Error("No activated account yet: register and activate one first");

    const now = new Date();
    const summary = await prisma.$transaction(
      async (tx) => {
        await removeDemo(tx, organization.id);
        const customerIds = await seedCustomers(tx, organization.id);
        const productsByType = new Map<DemoType, SeededProduct[]>();
        for (const type of DEMO_TYPES) {
          productsByType.set(type, await seedProducts(tx, organization.id, type));
        }
        const bookings = await seedBookings(tx, organization.id, customerIds, productsByType, now);
        const invoices = await seedInvoices(tx, organization.id, bookings, now);
        const live = bookings.filter((b) => b.status !== "cancelled");
        return {
          organization: organization.name,
          types: DEMO_TYPES.map((type) => type.name).join(", "),
          products: [...productsByType.values()].flat().length,
          customers: customerIds.length,
          bookings: bookings.length + 1,
          activeNow: live.filter((b) => b.startsAt <= now && b.endsAt > now).length,
          today: live.filter((b) => dateKey(b.startsAt) === dateKey(now)).length,
          invoices: invoices.join(", "),
        };
      },
      { timeout: TRANSACTION_TIMEOUT_MS },
    );
    console.info(JSON.stringify(summary, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

await main();
