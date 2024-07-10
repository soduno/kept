import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { RedisService } from "../src/infra/redis.service.js";
import { MailService } from "../src/mail/mail.service.js";
import { MailTransport } from "../src/mail/mail-transport.js";
import { resetDb } from "./support/reset-db.js";
import { activate, register, signUp } from "./support/sign-up.js";
import { startTestApp } from "./support/start-test-app.js";

const PASSWORD = "hemmelig1";

const REGISTRATION = {
  firstName: "Mette",
  lastName: "Lund",
  email: "mette@nordlys.dk",
  password: PASSWORD,
  organizationName: "Nordlys ApS",
  cvr: "38291045",
  resourceTypeNames: ["Lokaler", "Udstyr"],
  termsAccepted: true,
};

function refreshCookieOf(setCookie: string | string[] | undefined): string {
  const header = Array.isArray(setCookie) ? setCookie[0] : setCookie;
  const pair = header?.split(";")[0];
  if (!pair) throw new Error("No refresh cookie was set");
  return pair;
}

describe("auth", () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await resetDb(app);
  });

  afterAll(async () => {
    await app.close();
  });

  function postRegister(body: object) {
    return app.inject({ method: "POST", url: "/auth/register", payload: body });
  }

  function resendActivation(email = REGISTRATION.email) {
    return app.inject({ method: "POST", url: "/auth/activation/resend", payload: { email } });
  }

  function login(password = PASSWORD, remember = false) {
    return app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: REGISTRATION.email, password, remember },
    });
  }

  describe("POST /auth/register", () => {
    it("creates the account without signing in and mails an activation link", async () => {
      const link = await register(app, REGISTRATION);

      expect(link.pathname).toBe("/activate");
      expect(link.searchParams.get("email")).toBe(REGISTRATION.email);
      expect(link.searchParams.get("token")).toEqual(expect.any(String));

      const response = await login();
      expect(response.statusCode).toBe(403);
      expect(response.json()).toMatchObject({ message: "account_not_activated" });
    });

    it("refuses an address that already has an account", async () => {
      await register(app, REGISTRATION);
      const response = await postRegister({ ...REGISTRATION, email: "METTE@nordlys.dk" });

      expect(response.statusCode).toBe(409);
      expect(response.json()).toMatchObject({ message: "email_taken" });
    });

    it("still creates the account when Redis is down", async () => {
      const redis = app.get(RedisService);
      const failingEval = vi
        .spyOn(redis, "eval")
        .mockRejectedValue(new Error("Connection is closed."));

      await register(app, REGISTRATION);
      failingEval.mockRestore();
    });

    it("refuses a password under 8 characters and unaccepted terms", async () => {
      const response = await postRegister({
        ...REGISTRATION,
        password: "kort1",
        termsAccepted: false,
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        message: "validation_failed",
        issues: expect.arrayContaining([
          expect.objectContaining({ path: "password" }),
          expect.objectContaining({ path: "termsAccepted" }),
        ]),
      });
    });
  });

  describe("activation", () => {
    it("activates once, signs in and sets the refresh cookie", async () => {
      const token = (await register(app, REGISTRATION)).searchParams.get("token") ?? "";
      const response = await activate(app, token);

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        accessToken: expect.any(String),
        user: {
          email: "mette@nordlys.dk",
          firstName: "Mette",
          role: "admin",
          organization: { name: "Nordlys ApS" },
        },
      });
      const cookie = String(response.headers["set-cookie"]);
      expect(cookie).toMatch(/^kept_refresh=.+; Path=\/api\/auth; HttpOnly; SameSite=Strict/);
      expect(cookie).not.toContain("Max-Age");

      expect((await activate(app, token)).json()).toMatchObject({
        message: "invalid_activation_token",
      });
      expect((await login()).statusCode).toBe(200);
    });

    it("sends the activation mail with a button and the link as text", async () => {
      const send = vi.spyOn(app.get(MailTransport), "send").mockResolvedValue();
      const link = await register(app, REGISTRATION);

      expect(send).toHaveBeenCalledWith({
        to: REGISTRATION.email,
        subject: "Aktivér din Kept-konto",
        html: expect.stringContaining("Aktivér konto"),
        text: expect.stringContaining(link.toString()),
      });
      const html = String(send.mock.calls[0]?.[0].html);
      expect(html).toContain(link.toString().replaceAll("&", "&amp;"));
      send.mockRestore();
    });

    it("still creates the account when the mail can't be sent", async () => {
      const send = vi
        .spyOn(app.get(MailTransport), "send")
        .mockRejectedValue(new Error("Connection timeout"));

      await register(app, REGISTRATION);
      send.mockRestore();

      expect((await resendActivation()).statusCode).toBe(204);
    });

    it("refuses an unknown token", async () => {
      const response = await activate(app, "ukendt-token");

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ message: "invalid_activation_token" });
    });

    it("mails a new link to an account that isn't activated", async () => {
      await register(app, REGISTRATION);
      const send = vi.spyOn(app.get(MailService), "sendActivation");

      expect((await resendActivation()).statusCode).toBe(204);
      await vi.waitFor(() => expect(send).toHaveBeenCalledOnce());
      const link = new URL(String(send.mock.calls[0]?.[1]));
      send.mockRestore();

      expect((await activate(app, link.searchParams.get("token") ?? "")).statusCode).toBe(200);
    });

    it("answers 204 and sends nothing for an activated or unknown address", async () => {
      await signUp(app);
      const send = vi.spyOn(app.get(MailService), "sendActivation");

      const activated = await resendActivation();
      const unknown = await resendActivation("ukendt@nordlys.dk");
      await new Promise((resolve) => setImmediate(resolve));

      expect(activated.statusCode).toBe(204);
      expect(unknown.statusCode).toBe(204);
      expect(send).not.toHaveBeenCalled();
      send.mockRestore();
    });
  });

  describe("POST /auth/login", () => {
    beforeEach(async () => {
      await signUp(app);
    });

    it("signs in with the right password", async () => {
      const response = await login();

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ user: { email: "mette@nordlys.dk" } });
    });

    it("keeps the cookie past the browser session with Husk mig", async () => {
      const response = await login(PASSWORD, true);

      expect(String(response.headers["set-cookie"])).toContain("Max-Age=2592000");
    });

    it("refuses the address after ten attempts in a quarter of an hour", async () => {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        expect((await login("forkert-kode1")).statusCode).toBe(401);
      }
      const response = await login();

      expect(response.statusCode).toBe(429);
      expect(response.json()).toMatchObject({ message: "too_many_attempts" });
      expect(Number(response.headers["retry-after"])).toBeGreaterThan(0);
    });

    it("answers the same for a wrong password and an unknown address", async () => {
      const wrongPassword = await login("forkert-kode1");
      const unknownEmail = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: "ukendt@nordlys.dk", password: PASSWORD },
      });

      expect(wrongPassword.statusCode).toBe(401);
      expect(unknownEmail.statusCode).toBe(401);
      expect(wrongPassword.json()).toMatchObject({ message: "invalid_credentials" });
      expect(unknownEmail.json()).toMatchObject({ message: "invalid_credentials" });
    });
  });

  describe("GET /auth/me", () => {
    it("returns the signed-in user", async () => {
      const { accessToken } = (await signUp(app)).session;
      const response = await app.inject({
        method: "GET",
        url: "/auth/me",
        headers: { authorization: `Bearer ${accessToken}` },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ email: "mette@nordlys.dk", locale: "da" });
    });

    it("refuses a missing or tampered token", async () => {
      const { accessToken } = (await signUp(app)).session;
      const missing = await app.inject({ method: "GET", url: "/auth/me" });
      const tampered = await app.inject({
        method: "GET",
        url: "/auth/me",
        headers: { authorization: `Bearer ${accessToken}x` },
      });

      expect(missing.statusCode).toBe(401);
      expect(tampered.statusCode).toBe(401);
    });
  });

  describe("POST /auth/refresh and /auth/logout", () => {
    function refresh(cookie: string) {
      return app.inject({ method: "POST", url: "/auth/refresh", headers: { cookie } });
    }

    it("rotates the refresh token", async () => {
      const first = (await signUp(app)).cookie;
      const response = await refresh(first);

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ accessToken: expect.any(String) });
      expect(refreshCookieOf(response.headers["set-cookie"])).not.toBe(first);
    });

    it("ends the whole session when a used token comes back", async () => {
      const first = (await signUp(app)).cookie;
      const second = refreshCookieOf((await refresh(first)).headers["set-cookie"]);

      expect((await refresh(first)).statusCode).toBe(401);
      expect((await refresh(second)).statusCode).toBe(401);
    });

    it("signs out: the cookie is cleared and no longer refreshes", async () => {
      const { cookie } = await signUp(app);
      const response = await app.inject({
        method: "POST",
        url: "/auth/logout",
        headers: { cookie },
      });

      expect(response.statusCode).toBe(204);
      expect(String(response.headers["set-cookie"])).toContain("Max-Age=0");
      expect((await refresh(cookie)).statusCode).toBe(401);
    });

    it("refuses a refresh without a cookie", async () => {
      const response = await app.inject({ method: "POST", url: "/auth/refresh" });

      expect(response.statusCode).toBe(401);
    });
  });

  describe("PATCH /auth/me", () => {
    it("updates the profile and clears an empty phone", async () => {
      const { authorization } = (await signUp(app)).headers;
      const update = (payload: object) =>
        app.inject({ method: "PATCH", url: "/auth/me", headers: { authorization }, payload });

      const first = await update({
        lastName: "Holm",
        phone: "+45 12 34 56 78",
        weekStartsOn: "sunday",
      });
      const cleared = await update({ phone: "" });

      expect(first.statusCode).toBe(200);
      expect(first.json()).toMatchObject({
        firstName: "Mette",
        lastName: "Holm",
        phone: "+45 12 34 56 78",
        weekStartsOn: "sunday",
      });
      expect(cleared.json()).toMatchObject({ phone: null, lastName: "Holm" });
      expect((await update({ timeZone: "Mars/Olympus" })).statusCode).toBe(400);
    });
  });

  describe("sessions and password change", () => {
    const LAPTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0 Safari/537.36";
    const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1";

    async function signIn(userAgent: string) {
      const response = await app.inject({
        method: "POST",
        url: "/auth/login",
        headers: { "user-agent": userAgent },
        payload: { email: REGISTRATION.email, password: PASSWORD },
      });
      return {
        cookie: refreshCookieOf(response.headers["set-cookie"]),
        authorization: `Bearer ${response.json().accessToken}`,
      };
    }

    function sessions(device: { cookie: string; authorization: string }) {
      return app.inject({ method: "GET", url: "/auth/sessions", headers: device });
    }

    function refresh(cookie: string) {
      return app.inject({ method: "POST", url: "/auth/refresh", headers: { cookie } });
    }

    beforeEach(async () => {
      await signUp(app);
    });

    it("lists the signed-in devices and marks this one", async () => {
      const laptop = await signIn(LAPTOP);
      await signIn(PHONE);
      const response = await sessions(laptop);

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ device: "Chrome · Windows", current: true }),
          expect.objectContaining({ device: "Safari · iPhone", current: false }),
        ]),
      );
    });

    it("ends another device's session, and only the user's own", async () => {
      const laptop = await signIn(LAPTOP);
      const phone = await signIn(PHONE);
      const phoneSession = (await sessions(laptop))
        .json()
        .find((session: { device: string }) => session.device === "Safari · iPhone");

      const end = () =>
        app.inject({
          method: "DELETE",
          url: `/auth/sessions/${phoneSession.id}`,
          headers: { authorization: laptop.authorization },
        });

      expect((await end()).statusCode).toBe(204);
      expect((await end()).statusCode).toBe(404);
      expect((await refresh(phone.cookie)).statusCode).toBe(401);
      expect((await refresh(laptop.cookie)).statusCode).toBe(200);
    });

    it("changes the password and ends every other session", async () => {
      const laptop = await signIn(LAPTOP);
      const phone = await signIn(PHONE);
      const change = (currentPassword: string) =>
        app.inject({
          method: "PUT",
          url: "/auth/password",
          headers: laptop,
          payload: { currentPassword, newPassword: "ny-kode-123" },
        });

      const wrong = await change("forkert-kode1");
      const right = await change(PASSWORD);

      expect(wrong.statusCode).toBe(400);
      expect(wrong.json()).toMatchObject({ message: "wrong_password" });
      expect(right.statusCode).toBe(204);
      expect((await refresh(laptop.cookie)).statusCode).toBe(200);
      expect((await refresh(phone.cookie)).statusCode).toBe(401);
      expect((await login("ny-kode-123")).statusCode).toBe(200);
    });
  });

  describe("password reset", () => {
    async function requestResetLink(): Promise<URL> {
      const send = vi.spyOn(app.get(MailService), "sendPasswordReset");
      const response = await app.inject({
        method: "POST",
        url: "/auth/password-reset",
        payload: { email: REGISTRATION.email },
      });
      expect(response.statusCode).toBe(204);

      await vi.waitFor(() => expect(send).toHaveBeenCalledOnce());
      const link = new URL(String(send.mock.calls[0]?.[1]));
      send.mockRestore();
      return link;
    }

    function confirm(token: string, password = "ny-kode-123") {
      return app.inject({
        method: "POST",
        url: "/auth/password-reset/confirm",
        payload: { token, password },
      });
    }

    beforeEach(async () => {
      await signUp(app);
    });

    it("answers 204 for an unknown address and sends nothing", async () => {
      const send = vi.spyOn(app.get(MailService), "sendPasswordReset");
      const response = await app.inject({
        method: "POST",
        url: "/auth/password-reset",
        payload: { email: "ukendt@nordlys.dk" },
      });
      await new Promise((resolve) => setImmediate(resolve));

      expect(response.statusCode).toBe(204);
      expect(send).not.toHaveBeenCalled();
      send.mockRestore();
    });

    it("mails a link that sets a new password once and ends every session", async () => {
      const cookie = refreshCookieOf((await login()).headers["set-cookie"]);
      const link = await requestResetLink();
      const token = link.searchParams.get("token") ?? "";

      expect(link.pathname).toBe("/reset-password");
      expect(link.searchParams.get("email")).toBe(REGISTRATION.email);
      expect((await confirm(token)).statusCode).toBe(204);
      expect((await confirm(token)).json()).toMatchObject({ message: "invalid_reset_token" });
      expect((await login()).statusCode).toBe(401);
      expect((await login("ny-kode-123")).statusCode).toBe(200);
      expect(
        (await app.inject({ method: "POST", url: "/auth/refresh", headers: { cookie } }))
          .statusCode,
      ).toBe(401);
    });

    it("refuses an unknown token", async () => {
      const response = await confirm("ukendt-token");

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ message: "invalid_reset_token" });
    });
  });
});
