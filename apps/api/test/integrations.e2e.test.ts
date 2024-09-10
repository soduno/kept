import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PrismaService } from "../src/infra/prisma.service.js";
import { addMember } from "./support/add-member.js";
import { createCustomer } from "./support/create-customer.js";
import { createProduct } from "./support/create-product.js";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

const DINERO_KEYS = {
  clientId: "kept-client",
  clientSecret: "kept-client-secret",
  apiKey: "company-api-key-9f3a",
};
const VALID_BASIC = `Basic ${Buffer.from("kept-client:kept-client-secret").toString("base64")}`;
const DINERO_ORGANIZATION = 17;
const TODAY = new Date().toISOString().slice(0, 10);

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

/** Answers Dinero's token and API endpoints the way Dinero does; `busyOnce` answers 429 first. */
function dineroFetch(options: { busyOnce?: string } = {}) {
  let busy = options.busyOnce;
  return vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    const headers = new Headers(init?.headers);
    if (busy && url.pathname.endsWith(busy)) {
      busy = undefined;
      return json({ message: "Too many requests" }, 429, { "retry-after": "0" });
    }

    if (url.host === "authz.dinero.dk") {
      const form = new URLSearchParams(String(init?.body));
      const valid =
        headers.get("authorization") === VALID_BASIC &&
        form.get("username") === DINERO_KEYS.apiKey &&
        form.get("password") === DINERO_KEYS.apiKey;
      return valid
        ? json({ access_token: "dinero-token", token_type: "Bearer", expires_in: 3600 })
        : json({ error: "invalid_grant" }, 400);
    }

    expect(headers.get("authorization")).toBe("Bearer dinero-token");
    const path = url.pathname.replace("/v1", "");
    if (path === "/organizations") return json([{ Id: DINERO_ORGANIZATION, Name: "Nordlys ApS" }]);
    if (path === `/${DINERO_ORGANIZATION}/accounts/entry`) {
      return json([
        { AccountNumber: 1000, Name: "Salg af ydelser" },
        { AccountNumber: 5820, Name: "Bank" },
      ]);
    }
    if (path === `/${DINERO_ORGANIZATION}/contacts`) return json({ ContactGuid: "contact-1" });
    if (path === `/${DINERO_ORGANIZATION}/invoices`) {
      return json({ Guid: "invoice-1", TimeStamp: "0000000000001" });
    }
    if (path === `/${DINERO_ORGANIZATION}/invoices/invoice-1/book`) return json({ Number: 1 });
    if (path === `/${DINERO_ORGANIZATION}/products`) return json({ ProductGuid: "item-1" });
    return json({ message: "Not found" }, 404);
  });
}

function calledPaths(fetchMock: ReturnType<typeof dineroFetch>): string[] {
  return fetchMock.mock.calls.map(([input]) => {
    const url = new URL(String(input));
    return `${url.host}${url.pathname}`;
  });
}

describe("integrations", () => {
  let app: NestFastifyApplication;
  let account: TestAccount;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
    account = await signUp(app);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  afterAll(async () => {
    await app.close();
  });

  function request(method: "GET" | "POST" | "PUT" | "DELETE", url: string, payload?: object) {
    return app.inject({ method, url, headers: account.headers, payload });
  }

  function connectDinero(keys: object = DINERO_KEYS, headers = account.headers) {
    return app.inject({ method: "PUT", url: "/integrations/dinero/keys", headers, payload: keys });
  }

  async function syncLog() {
    return (await request("GET", "/integrations/sync-log")).json();
  }

  it("lists every provider and how each is connected", async () => {
    const response = await request("GET", "/integrations");

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveLength(8);
    expect(response.json()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          provider: "dinero",
          available: true,
          connectionMethod: "keys",
          connected: false,
        }),
        expect.objectContaining({
          provider: "economic",
          available: true,
          connectionMethod: "grant",
        }),
        expect.objectContaining({ provider: "billy", available: false, connectionMethod: null }),
      ]),
    );
  });

  describe("Dinero with the company's own keys", () => {
    it("tries the keys, stores them and never sends them back", async () => {
      vi.stubGlobal("fetch", dineroFetch());
      const response = await connectDinero();
      const listed = (await request("GET", "/integrations")).json();

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        provider: "dinero",
        connected: true,
        accountLabel: "Nordlys ApS",
        keyHint: "9f3a",
        salesAccounts: [{ id: "1000", label: "1000 – Salg af ydelser" }],
      });
      expect(response.body).not.toContain(DINERO_KEYS.clientSecret);
      expect(response.body).not.toContain(DINERO_KEYS.apiKey);
      expect(JSON.stringify(listed)).not.toContain(DINERO_KEYS.apiKey);
      expect(await syncLog()).toMatchObject([
        { provider: "dinero", kind: "connected", detail: "Nordlys ApS", test: false },
      ]);
    });

    it("refuses keys Dinero refuses and stores nothing", async () => {
      vi.stubGlobal("fetch", dineroFetch());
      const response = await connectDinero({ ...DINERO_KEYS, clientSecret: "forkert" });
      const detail = (await request("GET", "/integrations/dinero")).json();

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ message: "invalid_provider_keys" });
      expect(detail).toMatchObject({ connected: false, keyHint: null });
    });

    it("keeps the access token until it runs out", async () => {
      const fetchMock = dineroFetch();
      vi.stubGlobal("fetch", fetchMock);
      await connectDinero();
      fetchMock.mockClear();
      const synced = await request("POST", "/integrations/dinero/sync");

      expect(synced.statusCode).toBe(200);
      expect(calledPaths(fetchMock)).not.toContain("authz.dinero.dk/dineroapi/oauth/token");
      expect(calledPaths(fetchMock)).toContain("api.dinero.dk/v1/organizations");
    });

    it("waits and asks again when Dinero answers 429", async () => {
      const fetchMock = dineroFetch({ busyOnce: "/organizations" });
      vi.stubGlobal("fetch", fetchMock);
      const response = await connectDinero();

      expect(response.statusCode).toBe(200);
      expect(calledPaths(fetchMock).filter((path) => path.endsWith("/organizations"))).toHaveLength(
        2,
      );
    });

    it("is for admins only, and disconnecting deletes the keys", async () => {
      vi.stubGlobal("fetch", dineroFetch());
      const staff = await addMember(app, account, "staff");

      expect((await connectDinero(DINERO_KEYS, staff)).statusCode).toBe(403);
      expect((await connectDinero()).statusCode).toBe(200);
      expect((await request("DELETE", "/integrations/dinero")).statusCode).toBe(204);
      expect((await request("DELETE", "/integrations/dinero")).statusCode).toBe(404);
      expect((await request("GET", "/integrations/dinero")).json()).toMatchObject({
        connected: false,
        keyHint: null,
      });
    });

    it("is connected with keys, not by granting access", async () => {
      const response = await request("POST", "/integrations/dinero/connect");

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ message: "connect_with_keys" });
    });
  });

  describe("e-conomic without Kept's app tokens", () => {
    it("connects a test account through the grant callback", async () => {
      const connect = await request("POST", "/integrations/economic/connect");
      const url = new URL(connect.json().url);
      const callback = await app.inject({ method: "GET", url: `${url.pathname}${url.search}` });
      const detail = (await request("GET", "/integrations/economic")).json();

      expect(url.origin).toBe("http://api.test");
      expect(callback.statusCode).toBe(302);
      expect(callback.headers.location).toMatch(/\/integrations\?provider=economic$/);
      expect(detail).toMatchObject({ connected: true, accountLabel: "Testkonto i e-conomic" });
      expect(await syncLog()).toMatchObject([
        { provider: "economic", kind: "connected", test: true },
      ]);
    });

    it("refuses a callback whose state was not signed by Kept", async () => {
      const callback = await app.inject({
        method: "GET",
        url: "/integrations/economic/callback?state=forfalsket.signatur&code=test-account",
      });

      expect(callback.headers.location).toMatch(/error=connect_expired$/);
      expect((await request("GET", "/integrations/economic")).json()).toMatchObject({
        connected: false,
      });
    });

    it("saves the settings of a connected provider", async () => {
      const connect = await request("POST", "/integrations/economic/connect");
      const url = new URL(connect.json().url);
      await app.inject({ method: "GET", url: `${url.pathname}${url.search}` });

      const settings = {
        salesAccountId: "1010",
        vatCodeId: "U25",
        numbering: "accounting",
        syncCustomers: false,
        syncProducts: true,
        autoBookInvoices: true,
        fetchPaymentStatus: true,
      };
      const response = await request("PUT", "/integrations/economic/settings", settings);

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ settings });
    });
  });

  describe("booking invoices", () => {
    let customerId: string;

    async function draftInvoice(): Promise<string> {
      const room = await createProduct(app, account);
      customerId = await createCustomer(app, account);
      const booking = await request("POST", "/bookings", {
        productId: room.id,
        resourceId: room.resourceId,
        customerId,
        startsAt: "2026-03-10T09:00:00+01:00",
        endsAt: "2026-03-10T11:00:00+01:00",
        participants: 4,
        addonIds: [],
        internalNote: "",
        sendConfirmation: false,
      });
      const ready = await request("GET", `/invoices/ready-bookings?customerId=${customerId}`);
      const draft = await request("POST", "/invoices", {
        customerId,
        issuedOn: TODAY,
        paymentTerms: "net_8",
        bookingIds: [booking.json().id],
        lines: ready.json()[0].lines,
        reference: null,
        orderNumber: null,
        note: "",
      });
      return draft.json().id;
    }

    function send(invoiceId: string, provider: string) {
      return request("POST", `/invoices/${invoiceId}/send`, {
        integrationProvider: provider,
        createCustomer: true,
        delivery: "none",
      });
    }

    it("books in Dinero with the stored keys and keeps the customer's contact", async () => {
      const fetchMock = dineroFetch();
      vi.stubGlobal("fetch", fetchMock);
      await connectDinero();
      const invoiceId = await draftInvoice();

      const response = await send(invoiceId, "dinero");
      const customer = (await request("GET", `/customers/${customerId}`)).json();
      const invoiceCall = fetchMock.mock.calls.find(([input]) =>
        String(input).endsWith(`/${DINERO_ORGANIZATION}/invoices`),
      );

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ status: "booked" });
      expect(calledPaths(fetchMock)).toEqual(
        expect.arrayContaining([
          `api.dinero.dk/v1/${DINERO_ORGANIZATION}/contacts`,
          `api.dinero.dk/v1/${DINERO_ORGANIZATION}/invoices`,
          `api.dinero.dk/v1/${DINERO_ORGANIZATION}/invoices/invoice-1/book`,
        ]),
      );
      expect(JSON.parse(String(invoiceCall?.[1]?.body))).toMatchObject({
        ContactGuid: "contact-1",
        ProductLines: [{ Quantity: 1, AccountNumber: 1000, BaseAmountValue: 720 }],
      });
      expect(customer).toMatchObject({ accountingProvider: "dinero" });
      expect((await syncLog())[0]).toMatchObject({
        kind: "invoice_booked",
        detail: response.json().number,
        test: false,
      });
    });

    it("leaves the invoice a draft when Dinero fails", async () => {
      vi.stubGlobal("fetch", dineroFetch());
      await connectDinero();
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => json({ message: "Down" }, 503)),
      );
      const invoiceId = await draftInvoice();

      const response = await send(invoiceId, "dinero");

      expect(response.statusCode).toBe(502);
      expect(response.json()).toMatchObject({ message: "booking_failed" });
      expect((await request("GET", `/invoices/${invoiceId}`)).json()).toMatchObject({
        status: "draft",
      });
      expect((await syncLog())[0]).toMatchObject({ kind: "sync_failed", provider: "dinero" });
    });

    it("books on a test account when no keys are stored", async () => {
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);
      const invoiceId = await draftInvoice();

      const response = await send(invoiceId, "dinero");

      expect(response.statusCode).toBe(200);
      expect(fetchMock).not.toHaveBeenCalled();
      expect((await syncLog())[0]).toMatchObject({ kind: "invoice_booked", test: true });
    });
  });

  describe("creating products as items", () => {
    function accountingIds(productId: string) {
      return app
        .get(PrismaService)
        .product.findUniqueOrThrow({ where: { id: productId }, select: { accountingIds: true } });
    }

    it("creates the item in Dinero after answering and keeps its id", async () => {
      const fetchMock = dineroFetch();
      vi.stubGlobal("fetch", fetchMock);
      await connectDinero();

      const room = await createProduct(app, account, { accountingProviders: ["dinero"] });

      await vi.waitFor(async () => {
        expect((await syncLog())[0]).toMatchObject({
          provider: "dinero",
          kind: "product_created",
          detail: "Mødelokale",
          test: false,
        });
      });
      const itemCall = fetchMock.mock.calls.find(([input]) =>
        String(input).endsWith(`/${DINERO_ORGANIZATION}/products`),
      );
      expect(JSON.parse(String(itemCall?.[1]?.body))).toMatchObject({
        Name: "Mødelokale",
        BaseAmountValue: 360,
        Unit: "hours",
        AccountNumber: 1000,
        ExternalReference: room.id,
      });
      expect(await accountingIds(room.id)).toEqual({ accountingIds: { dinero: "item-1" } });
    });

    it("saves the product when Dinero fails and logs the failure", async () => {
      vi.stubGlobal("fetch", dineroFetch());
      await connectDinero();
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => json({ message: "Down" }, 503)),
      );

      const room = await createProduct(app, account, { accountingProviders: ["dinero"] });

      expect(room.id).toEqual(expect.any(String));
      await vi.waitFor(async () => {
        expect((await syncLog())[0]).toMatchObject({ provider: "dinero", kind: "sync_failed" });
      });
      expect(await accountingIds(room.id)).toEqual({ accountingIds: {} });
    });

    it("leaves Dinero alone when the product isn't marked for it", async () => {
      const fetchMock = dineroFetch();
      vi.stubGlobal("fetch", fetchMock);
      await connectDinero();
      fetchMock.mockClear();

      await createProduct(app, account);

      expect(fetchMock).not.toHaveBeenCalled();
      expect((await syncLog())[0]).toMatchObject({ kind: "connected" });
    });
  });
});
