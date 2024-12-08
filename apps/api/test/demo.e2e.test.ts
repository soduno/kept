import type { CustomerOption, SessionDto } from "@kept/contracts";
import { type DevSeed, type DevSeedRow, readDevSeed } from "@kept/db";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DemoService } from "../src/auth/demo.service.js";
import { PrismaService } from "../src/infra/prisma.service.js";
import { createCustomer } from "./support/create-customer.js";
import { resetDb } from "./support/reset-db.js";
import { startTestApp } from "./support/start-test-app.js";

const TEMPLATE_EMAIL = "mail@simonduun.com";
const THREE_WEEKS_MS = 21 * 24 * 60 * 60 * 1000;

/** The template account's rows of one table in the committed seed. */
function templateRows(seed: DevSeed, table: "customers" | "bookings"): DevSeedRow[] {
  const user = seed.users.find((row) => row.email === TEMPLATE_EMAIL);
  const membership = seed.memberships.find((row) => row.user_id === user?.id);
  return seed[table].filter((row) => row.organization_id === membership?.organization_id);
}

describe("demo", () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
  });

  afterAll(async () => {
    await app.close();
  });

  async function startDemo() {
    const response = await app.inject({ method: "POST", url: "/auth/demo" });
    expect(response.statusCode).toBe(200);
    const session: SessionDto = response.json();
    const cookie = String(response.headers["set-cookie"]).split(";")[0] ?? "";
    return { session, headers: { authorization: `Bearer ${session.accessToken}` }, cookie };
  }

  describe("POST /auth/demo", () => {
    it("signs the visitor in to their own copy of the template's data", async () => {
      const visitor = await startDemo();

      expect(visitor.session.user).toMatchObject({
        email: expect.stringMatching(/^demo-.+@demo\.kept\.dk$/),
        role: "admin",
      });
      const customers = await app.inject({
        method: "GET",
        url: "/customers/options",
        headers: visitor.headers,
      });
      expect(customers.statusCode).toBe(200);
      const options: CustomerOption[] = customers.json();
      expect(options).toHaveLength(templateRows(await readDevSeed(), "customers").length);
    });

    it("gives every visitor a separate copy", async () => {
      const first = await startDemo();
      const second = await startDemo();

      expect(first.session.user.organization.id).not.toBe(second.session.user.organization.id);
      await createCustomer(app, first, { name: "Kun hos den første" });

      const secondCustomers = await app.inject({
        method: "GET",
        url: "/customers/options",
        headers: second.headers,
      });
      const options: CustomerOption[] = secondCustomers.json();
      expect(options.map((option) => option.name)).not.toContain("Kun hos den første");
    });

    it("moves the bookings by whole weeks so they sit around today", async () => {
      const seed = await readDevSeed();
      const weeksLater = Date.parse(`${seed.savedOn}T12:00:00Z`) + THREE_WEEKS_MS;
      vi.useFakeTimers({ toFake: ["Date"], now: weeksLater });
      const visitor = await startDemo();
      vi.useRealTimers();

      const prisma = app.get(PrismaService);
      const first = await prisma.booking.findFirst({
        where: { organizationId: visitor.session.user.organization.id },
        orderBy: { number: "asc" },
        select: { number: true, startsAt: true },
      });
      const template = templateRows(seed, "bookings").find((row) => row.number === first?.number);
      expect(first?.startsAt.getTime()).toBe(
        Date.parse(String(template?.starts_at)) + THREE_WEEKS_MS,
      );
    });

    it("deletes the copy and its user when the two hours are up", async () => {
      const visitor = await startDemo();
      const prisma = app.get(PrismaService);
      await prisma.organization.update({
        where: { id: visitor.session.user.organization.id },
        data: { demoExpiresAt: new Date(Date.now() - 1000) },
      });

      await app.get(DemoService).deleteExpired();

      const refresh = await app.inject({
        method: "POST",
        url: "/auth/refresh",
        headers: { cookie: visitor.cookie },
      });
      expect(refresh.statusCode).toBe(401);
      expect(await prisma.organization.count()).toBe(0);
      expect(await prisma.user.count()).toBe(0);
    });

    it("leaves copies that still have time", async () => {
      await startDemo();

      await app.get(DemoService).deleteExpired();

      const prisma = app.get(PrismaService);
      expect(await prisma.organization.count()).toBe(1);
      expect(await prisma.user.count()).toBe(1);
    });
  });
});
