import { BOOKING_TIME_ZONE } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createCustomer } from "./support/create-customer.js";
import { createProduct } from "./support/create-product.js";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

const DAY_MS = 24 * 60 * 60 * 1000;

function copenhagenDate(at: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: BOOKING_TIME_ZONE }).format(at);
}

describe("navigation", () => {
  let app: NestFastifyApplication;
  let account: TestAccount;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
    account = await signUp(app);
  });

  afterAll(async () => {
    await app.close();
  });

  function navigation() {
    return app.inject({ method: "GET", url: "/navigation", headers: account.headers });
  }

  it("is empty for a new organization", async () => {
    const response = await navigation();

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ bookingsToday: 0, invoicesReady: 0, nextBooking: null });
  });

  it("counts today's and ready bookings and names the next one", async () => {
    const customerId = await createCustomer(app, account);
    const today = copenhagenDate(Date.now());
    const tomorrow = copenhagenDate(Date.now() + DAY_MS);
    const earlyTodayEnd = `${today}T00:30:00+01:00`;
    const nextStartsAt = `${tomorrow}T09:00:00.000Z`;

    const bookings = [
      {
        resource: "Lokale A",
        startsAt: "2026-03-10T09:00:00+01:00",
        endsAt: "2026-03-10T10:00:00+01:00",
      },
      { resource: "Lokale B", startsAt: `${today}T00:00:00+01:00`, endsAt: earlyTodayEnd },
      { resource: "Lokale C", startsAt: nextStartsAt, endsAt: `${tomorrow}T10:00:00.000Z` },
    ];
    for (const booking of bookings) {
      const room = await createProduct(app, account, { attributes: { navn: booking.resource } });
      const response = await app.inject({
        method: "POST",
        url: "/bookings",
        headers: account.headers,
        payload: {
          productId: room.id,
          resourceId: room.resourceId,
          customerId,
          startsAt: booking.startsAt,
          endsAt: booking.endsAt,
          participants: 2,
          addonIds: [],
          internalNote: "",
          sendConfirmation: false,
        },
      });
      expect(response.statusCode).toBe(201);
    }

    const earlyTodayEnded = Date.now() > Date.parse(earlyTodayEnd);

    expect((await navigation()).json()).toEqual({
      bookingsToday: 1,
      invoicesReady: earlyTodayEnded ? 2 : 1,
      nextBooking: { title: "Holm & Co", resourceName: "Lokale C", startsAt: nextStartsAt },
    });
  });
});
