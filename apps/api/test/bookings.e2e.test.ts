import type { ProductDto } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createProduct } from "./support/create-product.js";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

/** A Wednesday in winter time, so Copenhagen is UTC+1. */
const DAY = "2027-03-10";

function at(clock: string): string {
  return `${DAY}T${clock}:00+01:00`;
}

describe("bookings", () => {
  let app: NestFastifyApplication;
  let account: TestAccount;
  let roomA: ProductDto;
  let roomB: ProductDto;
  let customerId: string;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
    account = await signUp(app);
    roomA = await createProduct(app, account, { attributes: { navn: "Lokale A" } });
    roomB = await createProduct(app, account, { attributes: { navn: "Lokale B" } });
    const customer = await post("/customers", {
      name: "Holm & Co",
      kind: "business",
      email: "info@holm.dk",
      phone: "",
      address: "",
      postalCity: "",
      cvr: null,
      ean: null,
      paymentTerms: "net_8",
    });
    customerId = customer.json().id;
  });

  afterAll(async () => {
    await app.close();
  });

  function post(url: string, body: object, headers = account.headers) {
    return app.inject({ method: "POST", url, headers, payload: body });
  }

  function get(url: string, headers = account.headers) {
    return app.inject({ method: "GET", url, headers });
  }

  function book(room: ProductDto, from: string, to: string, headers = account.headers) {
    return post(
      "/bookings",
      {
        productId: room.id,
        resourceId: room.resourceId,
        customerId,
        startsAt: at(from),
        endsAt: at(to),
        participants: 4,
        addonIds: [],
        internalNote: "",
        sendConfirmation: true,
      },
      headers,
    );
  }

  it("creates a booking, shows it on the day and counts it on the customer", async () => {
    const response = await book(roomA, "09:00", "11:00");
    const day = (await get(`/bookings/day?date=${DAY}`)).json();
    const customer = (await get(`/customers/${customerId}`)).json();

    expect(response.statusCode).toBe(201);
    expect(day).toMatchObject({
      date: DAY,
      bookingCount: 1,
      occupancyPercent: 10,
      conflicts: [],
      resources: [
        {
          name: "Lokale A",
          subtitle: "Lokaler",
          bookings: [
            {
              id: response.json().id,
              title: "Holm & Co",
              startsAt: "2027-03-10T08:00:00.000Z",
              endsAt: "2027-03-10T10:00:00.000Z",
              status: "confirmed",
              conflict: false,
            },
          ],
        },
        { name: "Lokale B", bookings: [] },
      ],
    });
    expect(customer).toMatchObject({ bookingCount: 1, lastBookedOn: DAY });
  });

  it("refuses an overlap, the type's turnaround included, with 409", async () => {
    await book(roomA, "09:00", "11:00");

    const overlapping = await book(roomA, "10:00", "12:00");
    const inBuffer = await book(roomA, "11:00", "12:00");
    const afterBuffer = await book(roomA, "11:30", "12:00");
    const otherRoom = await book(roomB, "10:00", "12:00");

    expect(overlapping.statusCode).toBe(409);
    expect(overlapping.json()).toMatchObject({ message: "booking_overlap" });
    expect(inBuffer.statusCode).toBe(409);
    expect(afterBuffer.statusCode).toBe(201);
    expect(otherRoom.statusCode).toBe(201);
  });

  it("answers availability with free alternatives", async () => {
    await book(roomA, "09:00", "11:00");

    const free = (
      await get(
        `/bookings/availability?resourceId=${roomA.resourceId}` +
          `&startsAt=${encodeURIComponent(at("12:00"))}&endsAt=${encodeURIComponent(at("13:00"))}`,
      )
    ).json();
    const taken = (
      await get(
        `/bookings/availability?resourceId=${roomA.resourceId}` +
          `&startsAt=${encodeURIComponent(at("10:00"))}&endsAt=${encodeURIComponent(at("11:00"))}`,
      )
    ).json();

    expect(free).toEqual({ available: true, conflicts: [], suggestions: [] });
    expect(taken).toMatchObject({
      available: false,
      conflicts: [{ title: "Holm & Co" }],
      suggestions: [
        { resourceId: roomA.resourceId, startsAt: "2027-03-10T10:30:00.000Z" },
        { resourceId: roomA.resourceId, startsAt: "2027-03-10T11:00:00.000Z" },
        { resourceId: roomB.resourceId, startsAt: "2027-03-10T09:00:00.000Z" },
      ],
    });
  });

  function quote(room: ProductDto, from: string, to: string, headers = account.headers) {
    return post(
      "/bookings/quote",
      {
        productId: room.id,
        resourceId: room.resourceId,
        startsAt: at(from),
        endsAt: at(to),
        participants: 1,
        addonIds: [],
      },
      headers,
    );
  }

  it("prices a booking per hour with VAT included", async () => {
    const response = await quote(roomA, "09:00", "11:30");

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      lines: [{ label: "Lokale A · 2,50 t × 450 kr.", amount: 112_500 }],
      vatRatePercent: 25,
      vat: 22_500,
      total: 112_500,
    });
  });

  it("prices in whichever of the product's units comes cheapest", async () => {
    const hall = await createProduct(app, account, {
      attributes: { navn: "Sal" },
      prices: { hour: 45_000, day: 200_000 },
    });

    const short = await quote(hall, "09:00", "11:00");
    const long = await quote(hall, "08:00", "18:00");

    expect(short.json()).toMatchObject({ total: 90_000 });
    expect(long.json()).toMatchObject({
      lines: [{ label: "Sal · 1 dag × 2.000 kr.", amount: 200_000 }],
      total: 200_000,
    });
  });

  it("refuses bad times, another product's resource and another organization's product", async () => {
    const backwards = await book(roomA, "11:00", "09:00");
    const wrongResource = await book({ ...roomA, resourceId: roomB.resourceId }, "09:00", "10:00");
    const other = await signUp(app, "jens@andet.dk");
    const foreign = await quote(roomA, "09:00", "10:00", other.headers);

    expect(backwards.statusCode).toBe(400);
    expect(wrongResource.json()).toMatchObject({ message: "resource_not_offered" });
    expect(foreign.statusCode).toBe(404);
  });

  it("refuses a booking shorter than a day type's minimum days", async () => {
    const typeResponse = await post("/resource-types", {
      name: "Køretøjer",
      rentalMode: "daily",
      unitMode: "unique",
      attributes: [],
      priceUnits: ["day"],
      rules: {
        defaultDurationMinutes: 1440,
        minRentalDays: 2,
        deposit: null,
        turnaroundMinutes: 0,
      },
    });
    const van = (
      await post("/products", {
        resourceTypeId: typeResponse.json().id,
        attributes: {},
        prices: { day: 89_500 },
        vatClass: "standard",
        status: "published",
        showInOnlineBooking: true,
        tags: [],
        accountingProviders: [],
      })
    ).json();

    const oneDay = await post("/bookings", {
      productId: van.id,
      resourceId: van.resourceId,
      customerId,
      startsAt: "2027-03-10T08:00:00+01:00",
      endsAt: "2027-03-11T08:00:00+01:00",
      participants: 1,
      addonIds: [],
      internalNote: "",
      sendConfirmation: false,
    });
    const twoDays = await post("/bookings", {
      productId: van.id,
      resourceId: van.resourceId,
      customerId,
      startsAt: "2027-03-10T08:00:00+01:00",
      endsAt: "2027-03-12T08:00:00+01:00",
      participants: 1,
      addonIds: [],
      internalNote: "",
      sendConfirmation: false,
    });

    expect(oneDay.json()).toMatchObject({ message: "rental_too_short" });
    expect(twoDays.statusCode).toBe(201);
    expect(twoDays.json()).toMatchObject({ id: expect.any(String) });
  });
});
