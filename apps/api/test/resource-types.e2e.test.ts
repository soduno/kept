import type { CreateResourceTypeBody } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

const BOOKS: CreateResourceTypeBody = {
  name: "Bøger",
  rentalMode: "loan",
  unitMode: "unique",
  attributes: [
    {
      key: "isbn",
      label: "ISBN",
      kind: "text",
      required: true,
      filterable: false,
      public: true,
      unique: true,
      options: [],
      relationTypeId: null,
    },
    {
      key: "genre",
      label: "Genre",
      kind: "select",
      required: false,
      filterable: true,
      public: true,
      unique: false,
      options: ["Krimi", "Roman"],
      relationTypeId: null,
    },
  ],
  priceUnits: ["two_weeks"],
  rules: {
    defaultDurationMinutes: 20_160,
    minRentalDays: 14,
    deposit: 10_000,
    turnaroundMinutes: 0,
  },
};

describe("resource types", () => {
  let app: NestFastifyApplication;
  let account: TestAccount;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
    account = await signUp(app, "mette@nordlys.dk", ["Lokaler"]);
  });

  afterAll(async () => {
    await app.close();
  });

  function create(body: object, headers = account.headers) {
    return app.inject({ method: "POST", url: "/resource-types", headers, payload: body });
  }

  it("lists the types the account was created with", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/resource-types",
      headers: account.headers,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject([
      { name: "Lokaler", rentalMode: "hourly", attributes: [], resourceCount: 0 },
    ]);
  });

  it("creates a type with its attributes and rules", async () => {
    const response = await create(BOOKS);

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      name: "Bøger",
      attributes: [{ key: "isbn" }, { key: "genre", options: ["Krimi", "Roman"] }],
      rules: { deposit: 10_000 },
    });
  });

  it("refuses a select without options and a taken name", async () => {
    const [isbn, genre] = BOOKS.attributes;
    const noOptions = await create({ ...BOOKS, attributes: [isbn, { ...genre, options: [] }] });
    const taken = await create({ ...BOOKS, name: "Lokaler" });

    expect(noOptions.statusCode).toBe(400);
    expect(taken.statusCode).toBe(409);
    expect(taken.json()).toMatchObject({ message: "resource_type_name_taken" });
  });

  it("updates a type but keeps a saved attribute's kind", async () => {
    const { id } = (await create(BOOKS)).json();
    const [isbn, genre] = BOOKS.attributes;

    const kindChanged = await app.inject({
      method: "PUT",
      url: `/resource-types/${id}`,
      headers: account.headers,
      payload: { ...BOOKS, attributes: [{ ...isbn, kind: "number" }] },
    });
    const renamed = await app.inject({
      method: "PUT",
      url: `/resource-types/${id}`,
      headers: account.headers,
      payload: { ...BOOKS, name: "Bibliotek", attributes: [genre] },
    });

    expect(renamed.statusCode).toBe(200);
    expect(renamed.json()).toMatchObject({ name: "Bibliotek", attributes: [{ key: "genre" }] });
    expect(kindChanged.statusCode).toBe(400);
  });

  it("keeps each organization's types to itself", async () => {
    const { id } = (await create(BOOKS)).json();
    const other = await signUp(app, "jens@andet.dk");

    const list = await app.inject({
      method: "GET",
      url: "/resource-types",
      headers: other.headers,
    });
    const update = await app.inject({
      method: "PUT",
      url: `/resource-types/${id}`,
      headers: other.headers,
      payload: BOOKS,
    });

    expect(list.json()).toEqual([]);
    expect(update.statusCode).toBe(404);
  });

  it("requires a signed-in user", async () => {
    const response = await app.inject({ method: "GET", url: "/resource-types" });

    expect(response.statusCode).toBe(401);
  });
});
