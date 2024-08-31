import type { CustomerDto } from "@kept/contracts";

/** "CVR 38291045 · EAN 5790001234567" for a business, "Privatkunde" for a private customer. */
export function customerIdentification(customer: CustomerDto): string {
  if (customer.kind === "private") return "Privatkunde";
  const parts = [customer.cvr && `CVR ${customer.cvr}`, customer.ean && `EAN ${customer.ean}`];
  return parts.filter(Boolean).join(" · ");
}
