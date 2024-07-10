import type { CreateResourceTypeBody } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { TestAccount } from "./sign-up.js";

/** Rooms by the hour, with an optional name field and half an hour to tidy up after each booking. */
export const ROOMS_TYPE: CreateResourceTypeBody = {
  name: "Lokaler",
  rentalMode: "hourly",
  unitMode: "unique",
  attributes: [
    {
      key: "navn",
      label: "Navn",
      kind: "text",
      required: false,
      filterable: false,
      public: true,
      unique: false,
      options: [],
      relationTypeId: null,
    },
  ],
  priceUnits: ["hour", "day"],
  rules: { defaultDurationMinutes: 60, minRentalDays: 1, deposit: null, turnaroundMinutes: 30 },
};

/** The id of the account's "Lokaler" type, created the first time it is asked for. */
export async function roomsType(
  app: NestFastifyApplication,
  account: TestAccount,
): Promise<string> {
  const types: { id: string; name: string }[] = (
    await app.inject({ method: "GET", url: "/resource-types", headers: account.headers })
  ).json();
  const existing = types.find((type) => type.name === ROOMS_TYPE.name);
  if (existing) return existing.id;

  const created = await app.inject({
    method: "POST",
    url: "/resource-types",
    headers: account.headers,
    payload: ROOMS_TYPE,
  });
  return created.json().id;
}
