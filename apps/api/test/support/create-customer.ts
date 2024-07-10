import type { CreateCustomerBody } from "@kept/contracts";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { TestAccount } from "./sign-up.js";

export const BUSINESS_CUSTOMER: CreateCustomerBody = {
  name: "Holm & Co",
  kind: "business",
  email: "info@holm.dk",
  phone: "",
  address: "Havnegade 4",
  postalCity: "8000 Aarhus C",
  cvr: "38291045",
  ean: null,
  paymentTerms: "net_8",
};

/** Creates a customer, `BUSINESS_CUSTOMER` with `changes` laid over it. */
export async function createCustomer(
  app: NestFastifyApplication,
  account: TestAccount,
  changes: Partial<CreateCustomerBody> = {},
): Promise<string> {
  const response = await app.inject({
    method: "POST",
    url: "/customers",
    headers: account.headers,
    payload: { ...BUSINESS_CUSTOMER, ...changes },
  });
  return response.json().id;
}
