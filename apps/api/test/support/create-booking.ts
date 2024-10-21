import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { TestAccount } from "./sign-up.js";

interface OneProductBooking {
  productId: string;
  customerId: string;
  startsAt: string;
  endsAt: string;
}

/** Books one unit of one product for the customer, without a confirmation mail. */
export function createBooking(
  app: NestFastifyApplication,
  account: TestAccount,
  booking: OneProductBooking,
) {
  return app.inject({
    method: "POST",
    url: "/bookings",
    headers: account.headers,
    payload: {
      customerId: booking.customerId,
      lines: [
        {
          productId: booking.productId,
          quantity: 1,
          startsAt: booking.startsAt,
          endsAt: booking.endsAt,
        },
      ],
      internalNote: "",
      sendConfirmation: false,
    },
  });
}
