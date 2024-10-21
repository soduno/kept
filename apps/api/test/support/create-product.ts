import type { CreateProductBody, ProductDto } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { roomsType } from "./rooms-type.js";
import type { TestAccount } from "./sign-up.js";

/** A meeting room of the "Lokaler" type at 450 kr. an hour, without its type. */
export const MEETING_ROOM_PRODUCT: Omit<CreateProductBody, "resourceTypeId"> = {
  attributes: { navn: "Mødelokale" },
  prices: { hour: 45_000 },
  vatClass: "standard",
  stock: 1,
  status: "published",
  showInOnlineBooking: true,
  tags: [],
  accountingProviders: [],
};

/**
 * Creates a "Lokaler" product, `MEETING_ROOM_PRODUCT` with `changes` laid over it, and with it
 * the resource it is booked through.
 */
export async function createProduct(
  app: NestFastifyApplication,
  account: TestAccount,
  changes: Partial<CreateProductBody> = {},
): Promise<ProductDto> {
  const resourceTypeId = await roomsType(app, account);
  const response = await app.inject({
    method: "POST",
    url: "/products",
    headers: account.headers,
    payload: { ...MEETING_ROOM_PRODUCT, resourceTypeId, ...changes },
  });
  return response.json();
}
