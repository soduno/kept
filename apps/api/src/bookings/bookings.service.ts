import {
  BOOKING_TIME_ZONE,
  type BookingDetailDto,
  type BookingDto,
  type BookingPeriod,
  type BookingPeriodQuery,
  type BookingQuote,
  type BookingQuoteBody,
  type BookingQuoteLine,
  type BookingToday,
  type CreateBookingBody,
  type QuoteLine,
} from "@kept/contracts";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { MailService } from "../mail/mail.service.js";
import { storedPrices } from "../products/product-prices.js";
import { bookingDetail } from "./booking-detail.js";
import { bookingPeriod } from "./booking-period.js";
import { linePrice, vatOf } from "./booking-quote.js";
import { bookingToday } from "./booking-today.js";
import { MINUTE_MS, MINUTES_PER_DAY, STANDARD_VAT_PERCENT } from "./bookings.constants.js";
import { BookingsRepository, type QuoteRow } from "./bookings.repository.js";
import { productSummary } from "./product-summary.js";

const ISO_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: BOOKING_TIME_ZONE });

function minutesOf(row: QuoteRow): number {
  return (row.endsAt.getTime() - row.startsAt.getTime()) / MINUTE_MS;
}

function vatRateOf(row: QuoteRow): number {
  return row.vatClass === "exempt" ? 0 : STANDARD_VAT_PERCENT;
}

function priceOf(row: QuoteRow): QuoteLine {
  return linePrice(row.name, storedPrices(row.prices), row.quantity, minutesOf(row));
}

/** Each line's VAT at its product's rate, summed. */
function totalsOf(rows: QuoteRow[]): { total: number; vat: number } {
  let total = 0;
  let vat = 0;
  for (const row of rows) {
    const amount = priceOf(row).amount;
    total += amount;
    vat += vatOf(amount, vatRateOf(row));
  }
  return { total, vat };
}

function quoteLine(row: QuoteRow): BookingQuoteLine {
  const busy =
    row.busyTitle && row.busyEndsAt && row.freeFrom
      ? {
          title: row.busyTitle,
          endsAt: row.busyEndsAt.toISOString(),
          freeFrom: row.freeFrom.toISOString(),
        }
      : null;
  const alternative =
    row.alternativeId && row.alternativeName
      ? { id: row.alternativeId, name: row.alternativeName }
      : null;

  return {
    price: priceOf(row),
    stock: row.stock,
    available: Math.max(row.available, 0),
    busy,
    alternative,
  };
}

@Injectable()
export class BookingsService {
  constructor(
    private readonly bookingsRepository: BookingsRepository,
    private readonly mail: MailService,
  ) {}

  async period(organizationId: string, query: BookingPeriodQuery): Promise<BookingPeriod> {
    const rows = await this.bookingsRepository.period(organizationId, query.from, query.to);
    return bookingPeriod(query.from, query.to, rows);
  }

  async today(organizationId: string): Promise<BookingToday> {
    const now = new Date();
    const rows = await this.bookingsRepository.today(organizationId, ISO_DATE.format(now));
    return bookingToday(rows, now);
  }

  async quote(organizationId: string, body: BookingQuoteBody): Promise<BookingQuote> {
    const rows = await this.quoted(organizationId, body);
    return { lines: rows.map(quoteLine), ...totalsOf(rows) };
  }

  /**
   * The booking's period is the span of its lines. A type rented by the day or lent out can't
   * be booked for less than its minimum days.
   */
  async create(organizationId: string, body: CreateBookingBody): Promise<BookingDto> {
    const [rows, customer] = await Promise.all([
      this.quoted(organizationId, body),
      this.bookingsRepository.customer(organizationId, body.customerId),
    ]);
    if (!customer) throw new NotFoundException("customer_not_found");

    const short = rows.find(
      (row) => row.rentalMode !== "hourly" && minutesOf(row) < row.minRentalDays * MINUTES_PER_DAY,
    );
    if (short) throw new BadRequestException({ message: "rental_too_short", line: short.position });

    const lines = rows.map((row) => {
      const price = priceOf(row);
      return {
        productId: row.productId,
        quantity: row.quantity,
        startsAt: row.startsAt,
        endsAt: row.endsAt,
        blockedTo: row.blockedTo,
        priceLines: [price],
        total: price.amount,
      };
    });
    const { total, vat } = totalsOf(rows);
    const startsAt = new Date(Math.min(...rows.map((row) => row.startsAt.getTime())));
    const endsAt = new Date(Math.max(...rows.map((row) => row.endsAt.getTime())));

    const id = await this.bookingsRepository.create({
      organizationId,
      customerId: customer.id,
      title: customer.name,
      status: "confirmed",
      startsAt,
      endsAt,
      returnable: rows.some((row) => row.rentalMode !== "hourly"),
      subtotal: total - vat,
      vat,
      total,
      vatRatePercent: rows.every((row) => row.vatClass === "exempt") ? 0 : STANDARD_VAT_PERCENT,
      internalNote: body.internalNote,
      lines,
    });

    const email = customer.email;
    if (body.sendConfirmation && email) {
      const products = productSummary(
        rows.map((row) => ({ quantity: row.quantity, product: { name: row.name } })),
      );
      setImmediate(() => void this.mail.sendBookingConfirmation(email, products, startsAt));
    }
    return { id };
  }

  async detail(organizationId: string, id: string): Promise<BookingDetailDto> {
    const row = await this.bookingsRepository.detail(organizationId, id);
    if (!row) throw new NotFoundException("booking_not_found");
    return bookingDetail(row);
  }

  /** A linked calendar event is cancelled in its calendar; an invoiced booking stays. */
  async cancel(organizationId: string, id: string): Promise<void> {
    const row = await this.bookingsRepository.detail(organizationId, id);
    if (!row) throw new NotFoundException("booking_not_found");
    if (row.status === "linked") throw new BadRequestException("booking_linked");
    if (row.invoiceId) throw new ConflictException("booking_invoiced");

    const cancelled = await this.bookingsRepository.cancel(row.id, row.customerId);
    if (!cancelled) throw new ConflictException("booking_changed");
  }

  /** Only a rental that has been handed out can come back, and only once. */
  async markReturned(organizationId: string, id: string): Promise<void> {
    const row = await this.bookingsRepository.detail(organizationId, id);
    if (!row) throw new NotFoundException("booking_not_found");
    if (!row.returnable) throw new BadRequestException("booking_not_returnable");
    if (row.startsAt > new Date()) throw new BadRequestException("booking_not_started");
    if (row.returnedAt) throw new ConflictException("booking_returned");

    const returned = await this.bookingsRepository.markReturned(row.id);
    if (!returned) throw new ConflictException("booking_changed");
  }

  /** Every line's product must be the organization's. */
  private async quoted(organizationId: string, body: BookingQuoteBody): Promise<QuoteRow[]> {
    const rows = await this.bookingsRepository.quote(organizationId, body.lines);
    if (rows.length !== body.lines.length) throw new NotFoundException("product_not_found");
    return rows;
  }
}
