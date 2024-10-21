import type { CreateProductBody, CreateResourceTypeBody } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { connectProvider } from "./support/connect-provider.js";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

function field(key: string, label: string, kind: "text" | "long_text" | "select", extra = {}) {
  return {
    key,
    label,
    kind,
    required: false,
    filterable: false,
    public: true,
    unique: false,
    options: [],
    relationTypeId: null,
    ...extra,
  };
}

const BOOKS: CreateResourceTypeBody = {
  name: "Bøger",
  rentalMode: "loan",
  unitMode: "unique",
  attributes: [
    field("beskrivelse", "Beskrivelse", "long_text"),
    field("titel", "Titel", "text", { required: true }),
    field("isbn", "ISBN", "text", { required: true, unique: true }),
    field("stand", "Stand", "select", { options: ["Som ny", "God", "Slidt"] }),
  ],
  priceUnits: ["two_weeks"],
  rules: {
    defaultDurationMinutes: 20_160,
    minRentalDays: 14,
    deposit: 10_000,
    turnaroundMinutes: 0,
  },
};

describe("products", () => {
  let app: NestFastifyApplication;
  let account: TestAccount;
  let booksId: string;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
    account = await signUp(app);
    booksId = (await post("/resource-types", BOOKS)).json().id;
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

  function dune(changes: Partial<CreateProductBody> = {}): CreateProductBody {
    return {
      resourceTypeId: booksId,
      attributes: {
        beskrivelse: "Indbundet første udgave.",
        titel: "Klit",
        isbn: "978-87-7973-012-4",
        stand: "God",
      },
      prices: { two_weeks: 0 },
      vatClass: "standard",
      stock: 2,
      status: "published",
      showInOnlineBooking: true,
      tags: ["roman"],
      accountingProviders: [],
      ...changes,
    };
  }

  it("creates a product named by its type's first text field, with its stock and a resource", async () => {
    const created = await post("/products", dune());
    const types = (await get("/resource-types")).json();
    const resources = (await get(`/resources?resourceTypeId=${booksId}`)).json();

    expect(created.statusCode).toBe(201);
    expect(created.json()).toEqual({ id: expect.any(String), resourceId: expect.any(String) });
    expect((await get("/products/options")).json()).toEqual([
      {
        id: created.json().id,
        name: "Klit",
        typeName: "Bøger",
        stock: 2,
        price: { unit: "two_weeks", amount: 0 },
      },
    ]);
    expect(types).toMatchObject([{ name: "Bøger", resourceCount: 1, priceUnits: ["two_weeks"] }]);
    expect(resources.items).toMatchObject([{ id: created.json().resourceId, name: "Klit" }]);
  });

  it("leaves drafts out of the booking options", async () => {
    await post("/products", dune({ status: "draft" }));

    expect((await get("/products/options")).json()).toEqual([]);
  });

  it("refuses a negative or broken stock", async () => {
    const negative = await post("/products", dune({ stock: -1 }));
    const fraction = await post("/products", dune({ stock: 1.5 }));

    expect(negative.statusCode).toBe(400);
    expect(fraction.statusCode).toBe(400);
  });

  it("checks the values against the type's fields", async () => {
    const missing = await post("/products", dune({ attributes: { isbn: "1" } }));
    const badOption = await post(
      "/products",
      dune({ attributes: { titel: "Klit", isbn: "1", stand: "Våd" } }),
    );

    expect(missing.statusCode).toBe(400);
    expect(missing.json()).toMatchObject({
      message: "invalid_attributes",
      issues: [{ path: "titel" }],
    });
    expect(badOption.json()).toMatchObject({ issues: [{ path: "stand" }] });
  });

  it("refuses a unique field's value that another product of the type has", async () => {
    await post("/products", dune());
    const again = await post("/products", dune());
    const other = await post(
      "/products",
      dune({ attributes: { titel: "Klit", isbn: "978-87-7973-099-9" } }),
    );

    expect(again.statusCode).toBe(409);
    expect(again.json()).toMatchObject({ message: "attribute_not_unique", key: "isbn" });
    expect(other.statusCode).toBe(201);
  });

  it("only takes prices for the type's price units", async () => {
    const hourly = await post("/products", dune({ prices: { hour: 5_000 } }));

    expect(hourly.statusCode).toBe(400);
    expect(hourly.json()).toMatchObject({ message: "price_unit_not_offered" });
  });

  it("offers priced products as invoice lines without VAT", async () => {
    await post("/products", dune({ prices: { two_weeks: 12_500 } }));

    expect((await get("/products/invoice-options")).json()).toEqual([
      { id: expect.any(String), name: "Klit", unit: "stk.", unitPrice: 10_000, vatRatePercent: 25 },
    ]);
  });

  it("creates the product in an accounting system only when it is connected", async () => {
    const notConnected = await post("/products", dune({ accountingProviders: ["dinero"] }));
    await connectProvider(app, account, "dinero");
    const connected = await post("/products", dune({ accountingProviders: ["dinero"] }));
    const economic = await post(
      "/products",
      dune({
        attributes: { titel: "Klit", isbn: "2" },
        accountingProviders: ["economic"],
      }),
    );

    expect(notConnected.statusCode).toBe(422);
    expect(notConnected.json()).toMatchObject({ message: "integration_not_connected" });
    expect(connected.statusCode).toBe(201);
    expect(economic.statusCode).toBe(422);
    await vi.waitFor(async () => {
      expect((await get("/integrations/sync-log")).json()).toMatchObject([
        { provider: "dinero", kind: "product_created", detail: "Klit", test: true },
      ]);
    });
  });

  it("refuses another organization's resource type", async () => {
    const other = await signUp(app, "jens@andet.dk");
    const foreign = await post("/products", dune(), other.headers);

    expect(foreign.statusCode).toBe(400);
    expect(foreign.json()).toMatchObject({ message: "resource_type_not_found" });
  });

  it("lists categories by name and refuses a taken name", async () => {
    await post("/product-categories", { name: "Udstyr" });
    await post("/product-categories", { name: "Kurser" });
    const taken = await post("/product-categories", { name: "Kurser" });

    expect(taken.statusCode).toBe(409);
    expect((await get("/product-categories")).json()).toMatchObject([
      { name: "Kurser" },
      { name: "Udstyr" },
    ]);
  });
});
