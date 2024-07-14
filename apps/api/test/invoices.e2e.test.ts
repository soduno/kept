import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createCustomer } from "./support/create-customer.js";
import { createProduct } from "./support/create-product.js";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

/** A past Tuesday in winter time, so the booking has ended and Copenhagen is UTC+1. */
const PAST_DAY = "2026-03-10";
const TODAY = new Date().toISOString().slice(0, 10);
const YEAR = TODAY.slice(0, 4);

describe("invoices", () => {
  let app: NestFastifyApplication;
  let account: TestAccount;
  let customerId: string;
  let bookingId: string;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
    account = await signUp(app);
    const room = await createProduct(app, account, { attributes: { navn: "Lokale A" } });
    customerId = await createCustomer(app, account);
    const booking = await post("/bookings", {
      productId: room.id,
      resourceId: room.resourceId,
      customerId,
      startsAt: `${PAST_DAY}T09:00:00+01:00`,
      endsAt: `${PAST_DAY}T11:00:00+01:00`,
      participants: 4,
      addonIds: [],
      internalNote: "",
      sendConfirmation: false,
    });
    bookingId = booking.json().id;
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

  async function readyLines() {
    const ready = await get(`/invoices/ready-bookings?customerId=${customerId}`);
    return ready.json()[0].lines;
  }

  async function draft(issuedOn = TODAY) {
    return post("/invoices", {
      customerId,
      issuedOn,
      paymentTerms: "net_8",
      bookingIds: [bookingId],
      lines: await readyLines(),
      reference: "Mette Holm",
      orderNumber: null,
      note: "Tak for jeres booking.",
    });
  }

  it("lists the ended booking as ready, priced without VAT", async () => {
    const ready = (await get(`/invoices/ready-bookings?customerId=${customerId}`)).json();
    const summary = (await get("/invoices/summary")).json();

    expect(ready).toMatchObject([
      {
        id: bookingId,
        title: "Holm & Co",
        resourceName: "Lokale A",
        total: 90_000,
        lines: [{ bookingId, quantity: 1, unit: "stk.", unitPrice: 72_000, vatRatePercent: 25 }],
      },
    ]);
    expect(summary).toMatchObject({
      ready: { amount: 90_000, count: 1 },
      outstanding: { amount: 0, count: 0 },
      counts: { all: 0 },
    });
  });

  it("drafts an invoice from the booking with the next number", async () => {
    const response = await draft();
    const ready = (await get(`/invoices/ready-bookings?customerId=${customerId}`)).json();
    const next = (await get("/invoices/next-number")).json();

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      number: `${YEAR}-0001`,
      status: "draft",
      bookingId,
      bookingTitle: "Holm & Co",
      bookingCount: 1,
      subtotal: 72_000,
      vatRatePercent: 25,
      vat: 18_000,
      total: 90_000,
      customer: {
        name: "Holm & Co",
        attention: "Mette Holm",
        addressLines: ["Havnegade 4", "8000 Aarhus C"],
        vatNumber: "38291045",
      },
      history: [{ text: "Kladde oprettet" }],
    });
    expect(ready).toEqual([]);
    expect(next).toEqual({ number: `${YEAR}-0002` });
    expect((await get("/invoices/summary")).json()).toMatchObject({
      counts: { all: 1, draft: 1, sent: 0, overdue: 0, paid: 0 },
    });
  });

  it("refuses a booking that is already invoiced without using a number", async () => {
    const lines = await readyLines();
    await draft();

    const again = await post("/invoices", {
      customerId,
      issuedOn: TODAY,
      paymentTerms: "net_8",
      bookingIds: [bookingId],
      lines,
      reference: null,
      orderNumber: null,
      note: "",
    });

    expect(again.statusCode).toBe(400);
    expect(again.json()).toMatchObject({ message: "booking_not_ready" });
    expect((await get("/invoices/next-number")).json()).toEqual({ number: `${YEAR}-0002` });
  });

  it("books and sends a draft once and moves the customer's open total", async () => {
    const { id } = (await draft()).json();

    const sent = await post(`/invoices/${id}/send`, {
      integrationProvider: "dinero",
      createCustomer: true,
      delivery: "email",
    });
    const again = await post(`/invoices/${id}/send`, {
      integrationProvider: null,
      createCustomer: false,
      delivery: "none",
    });
    const customer = (await get(`/customers/${customerId}`)).json();

    expect(sent.statusCode).toBe(200);
    expect(sent.json()).toMatchObject({
      status: "sent",
      history: [
        { text: "Kladde oprettet" },
        { text: "Bogført i Dinero" },
        { text: "Sendt til info@holm.dk" },
      ],
    });
    expect(again.statusCode).toBe(409);
    expect(customer).toMatchObject({ openInvoicesTotal: 90_000, revenue: 90_000 });
  });

  it("filters the list by tab and search and counts the tabs", async () => {
    const { id } = (await draft("2026-01-05")).json();
    await post(`/invoices/${id}/send`, {
      integrationProvider: null,
      createCustomer: false,
      delivery: "none",
    });

    const overdue = (await get("/invoices?status=overdue")).json();
    const drafts = (await get("/invoices?status=draft")).json();
    const search = (await get("/invoices?search=holm")).json();
    const summary = (await get("/invoices/summary")).json();

    expect(overdue.items).toMatchObject([
      { id, status: "sent", overdue: true, customerName: "Holm & Co", dueOn: "2026-01-13" },
    ]);
    expect(drafts.items).toEqual([]);
    expect(search.items).toHaveLength(1);
    expect(summary).toMatchObject({
      ready: { amount: 0, count: 0 },
      outstanding: { amount: 90_000, count: 1 },
      overdue: { amount: 90_000, count: 1 },
      counts: { all: 1, draft: 0, sent: 0, overdue: 1, paid: 0 },
    });
  });

  it("keeps each organization's invoices to itself", async () => {
    const { id } = (await draft()).json();
    const other = await signUp(app, "jens@andet.dk");

    expect((await get(`/invoices/${id}`, other.headers)).statusCode).toBe(404);
    expect((await get("/invoices", other.headers)).json()).toEqual({
      items: [],
      nextCursor: null,
    });
  });

  it("offers products as invoice lines priced without VAT", async () => {
    expect((await get("/products/invoice-options")).json()).toMatchObject([
      { name: "Lokale A", unit: "timer", unitPrice: 36_000, vatRatePercent: 25 },
    ]);
  });
});
