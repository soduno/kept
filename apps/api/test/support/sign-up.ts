import type { SessionDto } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { expect, vi } from "vitest";
import { MailService } from "../../src/mail/mail.service.js";

export interface TestAccount {
  session: SessionDto;
  /** Spread into `app.inject` to call as this account. */
  headers: { authorization: string };
  /** The refresh cookie as a `name=value` pair. */
  cookie: string;
}

/** Registers and returns the link from the activation mail it sends. */
export async function register(app: NestFastifyApplication, payload: object): Promise<URL> {
  const send = vi.spyOn(app.get(MailService), "sendActivation");
  const response = await app.inject({ method: "POST", url: "/auth/register", payload });
  expect(response.statusCode).toBe(204);

  await vi.waitFor(() => expect(send).toHaveBeenCalledOnce());
  const link = new URL(String(send.mock.calls[0]?.[1]));
  send.mockRestore();
  return link;
}

export function activate(app: NestFastifyApplication, token: string) {
  return app.inject({ method: "POST", url: "/auth/activate", payload: { token } });
}

/** Registers and activates a fresh account; `email` keeps two accounts in one test apart. */
export async function signUp(
  app: NestFastifyApplication,
  email = "mette@nordlys.dk",
  resourceTypeNames: string[] = [],
): Promise<TestAccount> {
  const link = await register(app, {
    firstName: "Mette",
    lastName: "Lund",
    email,
    password: "hemmelig1",
    organizationName: `Firma ${email}`,
    resourceTypeNames,
    termsAccepted: true,
  });
  const response = await activate(app, link.searchParams.get("token") ?? "");
  const session: SessionDto = response.json();
  const cookie = String(response.headers["set-cookie"]).split(";")[0] ?? "";
  return { session, headers: { authorization: `Bearer ${session.accessToken}` }, cookie };
}
