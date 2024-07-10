import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { addMember } from "./support/add-member.js";
import { resetDb } from "./support/reset-db.js";
import { signUp, type TestAccount } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

const COMPANY = {
  name: "Nordlys ApS",
  cvr: "38291045",
  address: "Havnegade 4",
  postalCity: "8000 Aarhus C",
  invoiceEmail: "Faktura@nordlys.dk",
  bankRegNumber: "1234",
  bankAccountNumber: "0012345678",
  defaultPaymentTerms: "net_14",
};

describe("organization", () => {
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

  function update(payload: object, headers: { authorization: string } = account.headers) {
    return app.inject({ method: "PUT", url: "/organization", headers, payload });
  }

  it("returns the company", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/organization",
      headers: account.headers,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      name: "Firma mette@nordlys.dk",
      cvr: null,
      defaultPaymentTerms: "net_8",
    });
  });

  it("lets an admin update it, empty fields becoming null", async () => {
    const response = await update({ ...COMPANY, address: "" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      ...COMPANY,
      address: null,
      invoiceEmail: "faktura@nordlys.dk",
    });
  });

  it("refuses a malformed CVR and bank account", async () => {
    const response = await update({ ...COMPANY, cvr: "123", bankRegNumber: "12a4" });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      issues: expect.arrayContaining([
        expect.objectContaining({ path: "cvr" }),
        expect.objectContaining({ path: "bankRegNumber" }),
      ]),
    });
  });

  it("refuses staff an update but shows them the members", async () => {
    const staff = await addMember(app, account, "staff");
    const refused = await update(COMPANY, staff);
    const members = await app.inject({
      method: "GET",
      url: "/organization/members",
      headers: staff,
    });

    expect(refused.statusCode).toBe(403);
    expect(refused.json()).toMatchObject({ message: "admin_only" });
    expect(members.json()).toMatchObject([
      { firstName: "Mette", role: "admin", current: false },
      { firstName: "Anna", role: "staff", current: true },
    ]);
  });
});
