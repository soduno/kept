import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

const BOOKS = {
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
      key: "pages",
      label: "Sider",
      kind: "number",
      required: false,
      filterable: false,
      public: true,
      unique: false,
      options: [],
      relationTypeId: null,
    },
  ],
  priceUnits: ["two_weeks"],
  rules: { defaultDurationMinutes: 20_160, minRentalDays: 14, deposit: null, turnaroundMinutes: 0 },
};

describe("resources", () => {
  let app: NestFastifyApplication;
  let account: TestAccount;
  let booksId: string;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
    account = await signUp(app);
    const type = await app.inject({
      method: "POST",
      url: "/resource-types",
      headers: account.headers,
      payload: BOOKS,
    });
    booksId = type.json().id;
  });

  afterAll(async () => {
    await app.close();
  });

  function create(body: object, headers = account.headers) {
    return app.inject({ method: "POST", url: "/resources", headers, payload: body });
  }

  function get(url: string, headers = account.headers) {
    return app.inject({ method: "GET", url, headers });
  }

  it("creates a resource, validates its attributes and counts it on the type", async () => {
    const response = await create({
      resourceTypeId: booksId,
      name: "Forbrydelse og straf",
      attributes: { isbn: "9788702", extra: "dropped" },
    });
    const types = (await get("/resource-types")).json();

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({
      id: expect.any(String),
      resourceTypeId: booksId,
      name: "Forbrydelse og straf",
      attributes: { isbn: "9788702", pages: null },
      quantity: 1,
      active: true,
    });
    expect(types).toMatchObject([{ id: booksId, resourceCount: 1 }]);
  });

  it("refuses values that don't fit the type", async () => {
    const missing = await create({ resourceTypeId: booksId, name: "Uden ISBN", attributes: {} });
    const wrongKind = await create({
      resourceTypeId: booksId,
      name: "Forkert",
      attributes: { isbn: "1", pages: "mange" },
    });

    expect(missing.statusCode).toBe(400);
    expect(missing.json()).toMatchObject({ message: "invalid_attributes" });
    expect(wrongKind.json()).toMatchObject({ issues: [{ path: "pages" }] });
  });

  it("lists a type's resources newest first and offers every active one", async () => {
    await create({ resourceTypeId: booksId, name: "Første", attributes: { isbn: "1" } });
    await create({ resourceTypeId: booksId, name: "Anden", attributes: { isbn: "2" } });
    await create({
      resourceTypeId: booksId,
      name: "Udgået",
      attributes: { isbn: "3" },
      active: false,
    });

    const page = (await get(`/resources?resourceTypeId=${booksId}&limit=2`)).json();
    const options = (await get("/resources/options")).json();

    expect(page.items.map((resource: { name: string }) => resource.name)).toEqual([
      "Udgået",
      "Anden",
    ]);
    expect(page.nextCursor).toEqual(expect.any(String));
    expect(options.map((resource: { name: string }) => resource.name)).toEqual(["Første", "Anden"]);
  });

  it("updates a resource", async () => {
    const { id } = (
      await create({ resourceTypeId: booksId, name: "Første", attributes: { isbn: "1" } })
    ).json();
    const response = await app.inject({
      method: "PUT",
      url: `/resources/${id}`,
      headers: account.headers,
      payload: { name: "Første udgave", attributes: { isbn: "1", pages: 320 } },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ name: "Første udgave", attributes: { pages: 320 } });
  });

  it("keeps each organization's resources to itself", async () => {
    const { id } = (
      await create({ resourceTypeId: booksId, name: "Første", attributes: { isbn: "1" } })
    ).json();
    const other = await signUp(app, "jens@andet.dk");

    const read = await get(`/resources/${id}`, other.headers);
    const intoOtherType = await create(
      { resourceTypeId: booksId, name: "Lånt", attributes: { isbn: "9" } },
      other.headers,
    );

    expect(read.statusCode).toBe(404);
    expect(intoOtherType.statusCode).toBe(400);
  });
});
