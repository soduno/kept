import type { ProductDto } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createProduct } from "./support/create-product.js";
import { createVan } from "./support/create-van.js";
import { linkEvent } from "./support/link-event.js";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

/** A Wednesday in winter time, so Copenhagen is UTC+1. */
const DAY = "2027-03-10";

function at(clock: string): string {
  return `${DAY}T${clock}:00+01:00`;
}

interface Line {
  product: ProductDto;
  startsAt: string;
  endsAt: string;
  quantity?: number;
}

function lineBody(line: Line) {
  return {
    productId: line.product.id,
    quantity: line.quantity ?? 1,
    startsAt: line.startsAt,
    endsAt: line.endsAt,
  };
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

  function bookLines(lines: Line[], headers = account.headers) {
    return post(
      "/bookings",
      { customerId, lines: lines.map(lineBody), internalNote: "", sendConfirmation: true },
      headers,
    );
  }

  function bookAt(product: ProductDto, startsAt: string, endsAt: string, quantity = 1) {
    return bookLines([{ product, startsAt, endsAt, quantity }]);
  }

  function book(room: ProductDto, from: string, to: string, quantity = 1) {
    return bookAt(room, at(from), at(to), quantity);
  }

  function quote(lines: Line[], headers = account.headers) {
    return post("/bookings/quote", { lines: lines.map(lineBody) }, headers);
  }

  it("creates a booking of several products, each for its own time, and counts it on the customer", async () => {
    const response = await bookLines([
      { product: roomA, startsAt: at("09:00"), endsAt: at("11:00") },
      { product: roomB, startsAt: at("10:00"), endsAt: at("13:00") },
    ]);
    const detail = (await get(`/bookings/${response.json().id}`)).json();
    const customer = (await get(`/customers/${customerId}`)).json();

    expect(response.statusCode).toBe(201);
    expect(detail).toMatchObject({
      startsAt: "2027-03-10T08:00:00.000Z",
      endsAt: "2027-03-10T12:00:00.000Z",
      total: 225_000,
      products: [
        {
          name: "Lokale A",
          startsAt: "2027-03-10T08:00:00.000Z",
          endsAt: "2027-03-10T10:00:00.000Z",
          conflict: false,
        },
        {
          name: "Lokale B",
          startsAt: "2027-03-10T09:00:00.000Z",
          endsAt: "2027-03-10T12:00:00.000Z",
          conflict: false,
        },
      ],
    });
    expect(customer).toMatchObject({ bookingCount: 1, lastBookedOn: DAY });
  });

  it("refuses a line its product hasn't enough units for, the type's turnaround included", async () => {
    await book(roomA, "09:00", "11:00");

    const overlapping = await bookLines([
      { product: roomB, startsAt: at("10:00"), endsAt: at("12:00") },
      { product: roomA, startsAt: at("10:00"), endsAt: at("12:00") },
    ]);
    const inBuffer = await book(roomA, "11:00", "12:00");
    const afterBuffer = await book(roomA, "11:30", "12:00");
    const otherRoom = await book(roomB, "10:00", "12:00");

    expect(overlapping.statusCode).toBe(409);
    expect(overlapping.json()).toMatchObject({ message: "booking_overlap", line: 1 });
    expect(inBuffer.statusCode).toBe(409);
    expect(afterBuffer.statusCode).toBe(201);
    expect(otherRoom.statusCode).toBe(201);
  });

  it("lets a product be out as many times at once as it has in stock", async () => {
    const projector = await createProduct(app, account, {
      attributes: { navn: "Projektor" },
      stock: 3,
    });
    await book(projector, "09:00", "12:00", 2);

    const lastOne = await book(projector, "10:00", "11:00");
    const oneTooMany = await book(projector, "10:30", "11:00");
    const afterwards = await book(projector, "12:30", "13:00", 3);
    const twoLinesTooMany = await bookLines([
      { product: projector, startsAt: at("14:00"), endsAt: at("15:00"), quantity: 2 },
      { product: projector, startsAt: at("14:30"), endsAt: at("16:00"), quantity: 2 },
    ]);
    const twoLinesApart = await bookLines([
      { product: projector, startsAt: at("14:00"), endsAt: at("15:00"), quantity: 3 },
      { product: projector, startsAt: at("15:30"), endsAt: at("16:00"), quantity: 3 },
    ]);

    expect(lastOne.statusCode).toBe(201);
    expect(oneTooMany.statusCode).toBe(409);
    expect(afterwards.statusCode).toBe(201);
    expect(twoLinesTooMany.statusCode).toBe(409);
    expect(twoLinesApart.statusCode).toBe(201);
  });

  it("prices each line for its quantity with VAT included, and says how many are free", async () => {
    const projector = await createProduct(app, account, {
      attributes: { navn: "Projektor" },
      prices: { hour: 10_000 },
      stock: 3,
    });
    await book(projector, "09:00", "10:00");

    const response = await quote([
      { product: roomA, startsAt: at("09:00"), endsAt: at("11:30") },
      { product: projector, startsAt: at("09:00"), endsAt: at("11:00"), quantity: 2 },
    ]);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      lines: [
        {
          price: { label: "Lokale A · 2,5 t × 450 kr.", amount: 112_500 },
          stock: 1,
          available: 1,
          busy: null,
          alternative: null,
        },
        {
          price: { label: "Projektor · 2 stk. × 2 t × 100 kr.", amount: 40_000 },
          stock: 3,
          available: 2,
          busy: null,
          alternative: null,
        },
      ],
      vat: 30_500,
      total: 152_500,
    });
  });

  it("says who holds a taken product, when it is free and which product of the type is", async () => {
    await book(roomA, "09:00", "11:00");

    const response = await quote([{ product: roomA, startsAt: at("10:00"), endsAt: at("12:00") }]);

    expect(response.json().lines).toEqual([
      {
        price: expect.any(Object),
        stock: 1,
        available: 0,
        busy: {
          title: "Holm & Co",
          endsAt: "2027-03-10T10:00:00.000Z",
          freeFrom: "2027-03-10T10:30:00.000Z",
        },
        alternative: { id: roomB.id, name: "Lokale B" },
      },
    ]);
  });

  it("prices in whichever of the product's units comes cheapest", async () => {
    const hall = await createProduct(app, account, {
      attributes: { navn: "Sal" },
      prices: { hour: 45_000, day: 200_000 },
    });

    const short = await quote([{ product: hall, startsAt: at("09:00"), endsAt: at("11:00") }]);
    const long = await quote([{ product: hall, startsAt: at("08:00"), endsAt: at("18:00") }]);

    expect(short.json()).toMatchObject({ total: 90_000 });
    expect(long.json()).toMatchObject({
      lines: [{ price: { label: "Sal · 1 dag × 2.000 kr.", amount: 200_000 } }],
      total: 200_000,
    });
  });

  it("shows one booking with its number, products, customer, price and note", async () => {
    const id = (await book(roomA, "09:00", "11:00")).json().id;
    const nextId = (await book(roomB, "09:00", "11:00")).json().id;
    const other = await signUp(app, "jens@andet.dk");

    const response = await get(`/bookings/${id}`);
    const next = (await get(`/bookings/${nextId}`)).json();
    const foreign = await get(`/bookings/${id}`, other.headers);
    const badId = await get("/bookings/not-a-uuid");

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      id,
      number: 1001,
      title: "Holm & Co",
      status: "confirmed",
      startsAt: "2027-03-10T08:00:00.000Z",
      endsAt: "2027-03-10T10:00:00.000Z",
      returnable: false,
      returnedAt: null,
      overdue: false,
      total: 90_000,
      internalNote: "",
      invoiceId: null,
      products: [
        {
          name: "Lokale A",
          typeName: "Lokaler",
          quantity: 1,
          startsAt: "2027-03-10T08:00:00.000Z",
          endsAt: "2027-03-10T10:00:00.000Z",
          conflict: false,
        },
      ],
      customer: { id: customerId, name: "Holm & Co", email: "info@holm.dk", phone: null },
    });
    expect(next).toMatchObject({ number: 1002 });
    expect(foreign.statusCode).toBe(404);
    expect(badId.statusCode).toBe(400);
  });

  it("shows a linked event's collision on both bookings, without it taking stock", async () => {
    const booked = (await book(roomA, "09:00", "11:00")).json().id;
    const eventId = await linkEvent(app, account, {
      productId: roomB.id,
      title: "Jens Madsen",
      startsAt: at("09:00"),
      endsAt: at("10:00"),
    });
    const overEvent = await book(roomB, "09:00", "10:00");
    await linkEvent(app, account, {
      productId: roomA.id,
      title: "Kalender",
      startsAt: at("10:00"),
      endsAt: at("12:00"),
    });

    const detail = (await get(`/bookings/${booked}`)).json();
    const event = (await get(`/bookings/${eventId}`)).json();

    expect(overEvent.statusCode).toBe(201);
    expect(detail).toMatchObject({ products: [{ name: "Lokale A", conflict: true }] });
    expect(event).toMatchObject({
      number: null,
      status: "linked",
      customer: null,
      products: [{ name: "Lokale B", conflict: true }],
    });
  });

  it("cancels a booking, frees its products and takes it off the customer's count", async () => {
    const id = (await book(roomA, "09:00", "11:00")).json().id;

    const response = await post(`/bookings/${id}/cancel`, {});
    const again = await post(`/bookings/${id}/cancel`, {});
    const period = (await get(`/bookings/period?from=${DAY}&to=${DAY}`)).json();
    const customer = (await get(`/customers/${customerId}`)).json();
    const rebooked = await book(roomA, "09:00", "11:00");

    expect(response.statusCode).toBe(204);
    expect(again.statusCode).toBe(404);
    expect(period.bookings).toEqual([]);
    expect(customer).toMatchObject({ bookingCount: 0 });
    expect(rebooked.statusCode).toBe(201);
  });

  it("refuses to cancel a linked event or another organization's booking", async () => {
    const id = (await book(roomA, "09:00", "11:00")).json().id;
    const eventId = await linkEvent(app, account, {
      productId: roomB.id,
      title: "Kalender",
      startsAt: at("09:00"),
      endsAt: at("10:00"),
    });
    const other = await signUp(app, "jens@andet.dk");

    const linked = await post(`/bookings/${eventId}/cancel`, {});
    const foreign = await post(`/bookings/${id}/cancel`, {}, other.headers);

    expect(linked.statusCode).toBe(400);
    expect(linked.json()).toMatchObject({ message: "booking_linked" });
    expect(foreign.statusCode).toBe(404);
  });

  it("refuses bad times, no lines, another organization's product or customer", async () => {
    const backwards = await book(roomA, "11:00", "09:00");
    const noQuantity = await book(roomA, "09:00", "10:00", 0);
    const noLines = await bookLines([]);
    const other = await signUp(app, "jens@andet.dk");
    const foreignQuote = await quote(
      [{ product: roomA, startsAt: at("09:00"), endsAt: at("10:00") }],
      other.headers,
    );
    const foreignBooking = await bookLines(
      [{ product: roomA, startsAt: at("09:00"), endsAt: at("10:00") }],
      other.headers,
    );

    expect(backwards.statusCode).toBe(400);
    expect(noQuantity.statusCode).toBe(400);
    expect(noLines.statusCode).toBe(400);
    expect(foreignQuote.statusCode).toBe(404);
    expect(foreignBooking.statusCode).toBe(404);
  });

  it("refuses a line shorter than a day type's minimum days", async () => {
    const van = await createVan(app, account, 2);

    const oneDay = await bookLines([
      { product: roomA, startsAt: at("09:00"), endsAt: at("10:00") },
      { product: van, startsAt: "2027-03-10T08:00:00+01:00", endsAt: "2027-03-11T08:00:00+01:00" },
    ]);
    const twoDays = await bookAt(van, "2027-03-10T08:00:00+01:00", "2027-03-12T08:00:00+01:00");

    expect(oneDay.json()).toMatchObject({ message: "rental_too_short", line: 1 });
    expect(twoDays.statusCode).toBe(201);
    expect(twoDays.json()).toMatchObject({ id: expect.any(String) });
  });

  it("shows the bookings in a period by when they start, rentals over several days included", async () => {
    const van = await createVan(app, account);
    const vanBooking = (
      await bookAt(van, "2027-03-08T09:00:00+01:00", "2027-03-12T17:00:00+01:00")
    ).json().id;
    const roomBooking = (await book(roomA, "09:00", "11:00")).json().id;
    const eventId = await linkEvent(app, account, {
      productId: roomA.id,
      title: "Kalender",
      startsAt: at("10:00"),
      endsAt: at("12:00"),
    });
    await bookAt(roomB, "2027-03-20T09:00:00+01:00", "2027-03-20T10:00:00+01:00");

    const period = (await get("/bookings/period?from=2027-03-11&to=2027-03-19")).json();
    const day = (await get("/bookings/period?from=2027-03-10&to=2027-03-10")).json();

    expect(period).toEqual({
      from: "2027-03-11",
      to: "2027-03-19",
      bookings: [
        {
          id: vanBooking,
          number: 1001,
          title: "Holm & Co",
          status: "confirmed",
          startsAt: "2027-03-08T08:00:00.000Z",
          endsAt: "2027-03-12T16:00:00.000Z",
          products: [
            {
              name: "Køretøjer",
              typeName: "Køretøjer",
              quantity: 1,
              startsAt: "2027-03-08T08:00:00.000Z",
              endsAt: "2027-03-12T16:00:00.000Z",
              conflict: false,
            },
          ],
          conflict: false,
          overdue: false,
        },
      ],
    });
    expect(day.bookings).toMatchObject([
      { id: vanBooking },
      { id: roomBooking, products: [{ name: "Lokale A" }], conflict: true },
      { id: eventId, number: null, status: "linked", conflict: true },
    ]);
  });

  it("refuses a period that ends before it starts or is too long", async () => {
    const backwards = await get("/bookings/period?from=2027-03-10&to=2027-03-09");
    const tooLong = await get("/bookings/period?from=2027-01-01&to=2027-03-10");
    const notADate = await get("/bookings/period?from=i-dag&to=2027-03-10");

    expect(backwards.statusCode).toBe(400);
    expect(tooLong.statusCode).toBe(400);
    expect(notADate.statusCode).toBe(400);
  });

  it("lists today's hand-outs and returns, overdue rentals and coming collisions", async () => {
    const van = await createVan(app, account);
    const today = TODAY.format(new Date());
    const meeting = (await bookAt(roomA, utc(today, 0, 11), utc(today, 0, 12))).json().id;
    const overdue = (await bookAt(van, utc(today, -4, 10), utc(today, -2, 10))).json().id;
    const colliding = (await bookAt(roomB, utc(today, 1, 11), utc(today, 1, 12))).json().id;
    await linkEvent(app, account, {
      productId: roomB.id,
      title: "Kalender",
      startsAt: utc(today, 1, 11),
      endsAt: utc(today, 1, 13),
    });

    const response = await get("/bookings/today");
    const detail = (await get(`/bookings/${overdue}`)).json();

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      handOuts: [
        expect.objectContaining({
          id: meeting,
          title: "Holm & Co",
          products: [expect.objectContaining({ name: "Lokale A", typeName: "Lokaler" })],
        }),
      ],
      returns: [expect.objectContaining({ id: meeting })],
      attention: [
        expect.objectContaining({ id: overdue, overdue: true, conflict: false }),
        expect.objectContaining({ id: colliding, conflict: true }),
      ],
    });
    expect(detail).toMatchObject({ returnable: true, returnedAt: null, overdue: true });
  });

  it("hands out and takes back only the products that move today", async () => {
    const today = TODAY.format(new Date());
    const roomC = await createProduct(app, account, { attributes: { navn: "Lokale C" } });
    const booking = (
      await bookLines([
        { product: roomA, startsAt: utc(today, 0, 9), endsAt: utc(today, 2, 9) },
        { product: roomB, startsAt: utc(today, -1, 9), endsAt: utc(today, 0, 11) },
        { product: roomC, startsAt: utc(today, 2, 9), endsAt: utc(today, 3, 9) },
      ])
    ).json().id;

    const { handOuts, returns } = (await get("/bookings/today")).json();

    expect(handOuts).toEqual([
      expect.objectContaining({
        id: booking,
        startsAt: utc(today, 0, 9),
        products: [expect.objectContaining({ name: "Lokale A" })],
      }),
    ]);
    expect(returns).toEqual([
      expect.objectContaining({
        id: booking,
        endsAt: utc(today, 0, 11),
        products: [expect.objectContaining({ name: "Lokale B" })],
      }),
    ]);
  });

  it("registers a rental's return once, and only for rentals that have started", async () => {
    const van = await createVan(app, account);
    const today = TODAY.format(new Date());
    const rental = (await bookAt(van, utc(today, -4, 10), utc(today, -2, 10))).json().id;
    const coming = (await bookAt(van, utc(today, 2, 10), utc(today, 4, 10))).json().id;
    const meeting = (await book(roomA, "09:00", "11:00")).json().id;
    const other = await signUp(app, "jens@andet.dk");

    const foreign = await post(`/bookings/${rental}/return`, {}, other.headers);
    const response = await post(`/bookings/${rental}/return`, {});
    const again = await post(`/bookings/${rental}/return`, {});
    const early = await post(`/bookings/${coming}/return`, {});
    const notRented = await post(`/bookings/${meeting}/return`, {});
    const detail = (await get(`/bookings/${rental}`)).json();
    const todayCards = (await get("/bookings/today")).json();

    expect(foreign.statusCode).toBe(404);
    expect(response.statusCode).toBe(204);
    expect(again.json()).toMatchObject({ statusCode: 409, message: "booking_returned" });
    expect(early.json()).toMatchObject({ statusCode: 400, message: "booking_not_started" });
    expect(notRented.json()).toMatchObject({ statusCode: 400, message: "booking_not_returnable" });
    expect(detail).toMatchObject({ returnedAt: expect.any(String), overdue: false });
    expect(todayCards.attention).toEqual([]);
  });
});

const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });

/** `hour` o'clock UTC, `days` from `date`: midday hours fall on the same day in Copenhagen. */
function utc(date: string, days: number, hour: number): string {
  const time = new Date(`${date}T00:00:00Z`);
  time.setUTCDate(time.getUTCDate() + days);
  time.setUTCHours(hour);
  return time.toISOString();
}
