import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

const NORDLYS = {
  name: "Nordlys ApS",
  kind: "business",
  email: "Mette@Nordlys.dk",
  phone: "+45 22 14 88 30",
  address: "Vestergade 12",
  postalCity: "8000 Aarhus C",
  cvr: "38291045",
  ean: null,
  paymentTerms: "net_8",
};

const JENS = {
  name: "Jens Madsen",
  kind: "private",
  email: "jens@madsen.dk",
  phone: "",
  address: "",
  postalCity: "",
  cvr: null,
  ean: null,
  paymentTerms: "on_booking",
};

describe("customers", () => {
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

  function create(body: object, headers = account.headers) {
    return app.inject({ method: "POST", url: "/customers", headers, payload: body });
  }

  function get(url: string, headers = account.headers) {
    return app.inject({ method: "GET", url, headers });
  }

  it("creates a customer and counts it", async () => {
    const response = await create(NORDLYS);

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      name: "Nordlys ApS",
      email: "mette@nordlys.dk",
      phone: "+45 22 14 88 30",
      bookingCount: 0,
      upcomingBookings: [],
      paidThisYear: 0,
    });
    expect((await get("/customers/summary")).json()).toEqual({ count: 1 });
  });

  it("stores empty optional fields as null", async () => {
    const response = await create(JENS);

    expect(response.json()).toMatchObject({ phone: null, address: null, cvr: null });
  });

  it("refuses a CVR on a private customer and a malformed CVR", async () => {
    const privateWithCvr = await create({ ...JENS, cvr: "38291045" });
    const shortCvr = await create({ ...NORDLYS, cvr: "123" });

    expect(privateWithCvr.statusCode).toBe(400);
    expect(shortCvr.statusCode).toBe(400);
  });

  it("lists newest first, filters by kind and searches", async () => {
    await create(NORDLYS);
    await create(JENS);
    await create({ ...NORDLYS, name: "Aarhus Bogklub", kind: "association", cvr: "35112233" });

    const all = (await get("/customers")).json();
    const business = (await get("/customers?kind=business")).json();
    const search = (await get("/customers?search=madsen")).json();

    expect(all.items.map((customer: { name: string }) => customer.name)).toEqual([
      "Aarhus Bogklub",
      "Jens Madsen",
      "Nordlys ApS",
    ]);
    expect(business.items).toHaveLength(2);
    expect(search.items).toMatchObject([{ name: "Jens Madsen" }]);
  });

  it("pages with a cursor", async () => {
    await create(NORDLYS);
    await create(JENS);

    const first = (await get("/customers?limit=1")).json();
    const second = (await get(`/customers?limit=1&cursor=${first.nextCursor}`)).json();

    expect(first.items).toMatchObject([{ name: "Jens Madsen" }]);
    expect(second).toMatchObject({ items: [{ name: "Nordlys ApS" }], nextCursor: null });
  });

  it("updates a customer", async () => {
    const { id } = (await create(NORDLYS)).json();
    const response = await app.inject({
      method: "PUT",
      url: `/customers/${id}`,
      headers: account.headers,
      payload: { ...NORDLYS, paymentTerms: "net_30" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ paymentTerms: "net_30" });
  });

  it("keeps each organization's customers to itself", async () => {
    const { id } = (await create(NORDLYS)).json();
    const other = await signUp(app, "jens@andet.dk");

    expect((await get(`/customers/${id}`, other.headers)).statusCode).toBe(404);
    expect((await get("/customers", other.headers)).json()).toEqual({
      items: [],
      nextCursor: null,
    });
  });

  it("lists every customer as an option by name", async () => {
    await create(NORDLYS);
    await create(JENS);

    expect((await get("/customers/options")).json()).toMatchObject([
      { name: "Jens Madsen", email: "jens@madsen.dk", bookingCount: 0 },
      { name: "Nordlys ApS", bookingCount: 0 },
    ]);
  });
});
