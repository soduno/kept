import type { ProductDto } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { TestAccount } from "./sign-up.js";

/** A van of a "Køretøjer" type rented by the day, for at least `minRentalDays`. */
export async function createVan(
  app: NestFastifyApplication,
  account: TestAccount,
  minRentalDays = 1,
): Promise<ProductDto> {
  const type = await app.inject({
    method: "POST",
    url: "/resource-types",
    headers: account.headers,
    payload: {
      name: "Køretøjer",
      rentalMode: "daily",
      unitMode: "unique",
      attributes: [],
      priceUnits: ["day"],
      rules: { defaultDurationMinutes: 1440, minRentalDays, deposit: null, turnaroundMinutes: 0 },
    },
  });
  const product = await app.inject({
    method: "POST",
    url: "/products",
    headers: account.headers,
    payload: {
      resourceTypeId: type.json().id,
      attributes: {},
      prices: { day: 89_500 },
      vatClass: "standard",
      stock: 1,
      status: "published",
      showInOnlineBooking: true,
      tags: [],
      accountingProviders: [],
    },
  });
  return product.json();
}
