import {
  type Availability,
  type AvailabilityQuery,
  type AvailabilitySuggestion,
  BOOKING_SLOT_MINUTES,
  BOOKING_TIME_ZONE,
  type BookingDay,
  type BookingDayQuery,
  type BookingDto,
  type BookingQuote,
  type BookingQuoteBody,
  type CreateBookingBody,
} from "@kept/contracts";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { MailService } from "../mail/mail.service.js";
import {
  type BookedRow,
  bookingDay,
  byResource,
  isBooked,
  timelineBooking,
} from "./booking-day.js";
import { quoteBooking } from "./booking-quote.js";
import { MINUTE_MS, MINUTES_PER_DAY, SAME_RESOURCE_SUGGESTIONS } from "./bookings.constants.js";
import { BookingsRepository, type DayRow, type PricedProduct } from "./bookings.repository.js";

const ISO_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: BOOKING_TIME_ZONE });

interface Range {
  from: number;
  to: number;
}

/** What a booking keeps the resource busy for: its time plus the buffers around it. */
interface Padding {
  before: number;
  after: number;
}

function padded(startsAt: number, endsAt: number, padding: Padding): Range {
  return { from: startsAt - padding.before, to: endsAt + padding.after };
}

function overlaps(booking: BookedRow, range: Range): boolean {
  return booking.blockedFrom.getTime() < range.to && booking.blockedTo.getTime() > range.from;
}

/** The bookings `range` runs into on a resource, and whether there is still room for it. */
function check(group: DayRow[], range: Range) {
  const [first] = group;
  const conflicts = group.filter(isBooked).filter((booking) => overlaps(booking, range));
  const room = first?.unitMode === "stock" ? first.quantity : 1;
  return { conflicts, free: conflicts.length < room };
}

/** The resource is busy for the type's turnaround after each booking. */
function turnaround(minutes: number): Padding {
  return { before: 0, after: minutes * MINUTE_MS };
}

@Injectable()
export class BookingsService {
  constructor(
    private readonly bookingsRepository: BookingsRepository,
    private readonly mail: MailService,
  ) {}

  async day(organizationId: string, query: BookingDayQuery): Promise<BookingDay> {
    const rows = await this.bookingsRepository.day(organizationId, query.date, null);
    return bookingDay(query.date, rows, new Date());
  }

  /**
   * Whether the resource is free for the time, with the type's turnaround. When it isn't: the
   * first free times of the same length on the same resource that day, then the same time on
   * the other resources of its type.
   */
  async availability(organizationId: string, query: AvailabilityQuery): Promise<Availability> {
    const resource = await this.bookingsRepository.resource(organizationId, query.resourceId);
    if (!resource?.active) throw new NotFoundException("resource_not_found");

    const startsAt = new Date(query.startsAt);
    const rows = await this.bookingsRepository.day(
      organizationId,
      ISO_DATE.format(startsAt),
      resource.resourceTypeId,
    );
    const padding = turnaround(resource.resourceType.turnaroundMinutes);
    const start = startsAt.getTime();
    const end = Date.parse(query.endsAt);
    const groups = byResource(rows);
    const own = groups.find((group) => group[0]?.resourceId === resource.id) ?? [];
    const { conflicts, free } = check(own, padded(start, end, padding));

    return {
      available: free,
      conflicts: conflicts.map((booking) => timelineBooking(booking, true)),
      suggestions: free ? [] : this.suggestions(own, groups, start, end, padding),
    };
  }

  async quote(organizationId: string, body: BookingQuoteBody): Promise<BookingQuote> {
    const product = await this.bookingsRepository.product(organizationId, body.productId);
    if (!product) throw new NotFoundException("product_not_found");
    return this.priced(product, body);
  }

  async create(organizationId: string, body: CreateBookingBody): Promise<BookingDto> {
    const [product, resource, customer] = await Promise.all([
      this.bookingsRepository.product(organizationId, body.productId),
      this.bookingsRepository.resource(organizationId, body.resourceId),
      this.bookingsRepository.customer(organizationId, body.customerId),
    ]);
    if (!product) throw new NotFoundException("product_not_found");
    if (!resource?.active) throw new NotFoundException("resource_not_found");
    if (!customer) throw new NotFoundException("customer_not_found");

    const offered = product.resources.map((link) => link.resourceId);
    if (offered.length > 0 && !offered.includes(resource.id)) {
      throw new BadRequestException("resource_not_offered");
    }
    const startsAt = new Date(body.startsAt);
    const endsAt = new Date(body.endsAt);
    const { rentalMode, minRentalDays, turnaroundMinutes } = resource.resourceType;
    const shortest = minRentalDays * MINUTES_PER_DAY * MINUTE_MS;
    if (rentalMode !== "hourly" && endsAt.getTime() - startsAt.getTime() < shortest) {
      throw new BadRequestException("rental_too_short");
    }

    const quote = this.priced(product, body);
    const blocked = padded(startsAt.getTime(), endsAt.getTime(), turnaround(turnaroundMinutes));
    const stock = resource.resourceType.unitMode === "stock";

    const id = await this.bookingsRepository.create(
      {
        organizationId,
        resourceId: resource.id,
        productId: product.id,
        customerId: customer.id,
        title: customer.name,
        status: "confirmed",
        startsAt,
        endsAt,
        blockedFrom: new Date(blocked.from),
        blockedTo: new Date(blocked.to),
        exclusive: !stock,
        participants: body.participants,
        priceLines: quote.lines,
        subtotal: quote.total - quote.vat,
        vat: quote.vat,
        total: quote.total,
        vatRatePercent: quote.vatRatePercent,
        internalNote: body.internalNote,
      },
      stock ? resource.quantity : null,
    );

    const email = customer.email;
    if (body.sendConfirmation && email) {
      setImmediate(() => void this.mail.sendBookingConfirmation(email, product.name, startsAt));
    }
    return { id };
  }

  /** Add-ons must be ones the product offers. */
  private priced(product: PricedProduct, body: BookingQuoteBody): BookingQuote {
    const addons = product.addons.map((link) => link.addon);
    const chosen = addons.filter((addon) => body.addonIds.includes(addon.id));
    if (chosen.length !== new Set(body.addonIds).size) {
      throw new BadRequestException("addon_not_offered");
    }
    const minutes = (Date.parse(body.endsAt) - Date.parse(body.startsAt)) / MINUTE_MS;
    return quoteBooking(product, chosen, minutes);
  }

  private suggestions(
    own: DayRow[],
    groups: DayRow[][],
    start: number,
    end: number,
    padding: Padding,
  ): AvailabilitySuggestion[] {
    const [first] = own;
    if (!first) return [];
    const length = end - start;
    const step = BOOKING_SLOT_MINUTES * MINUTE_MS;
    const suggestions: AvailabilitySuggestion[] = [];

    for (
      let slot = first.workStart.getTime();
      slot + length <= first.workEnd.getTime() && suggestions.length < SAME_RESOURCE_SUGGESTIONS;
      slot += step
    ) {
      if (slot !== start && check(own, padded(slot, slot + length, padding)).free) {
        suggestions.push(suggestion(first, slot, slot + length));
      }
    }

    for (const group of groups) {
      const [other] = group;
      if (other && other.resourceId !== first.resourceId) {
        if (check(group, padded(start, end, padding)).free) {
          suggestions.push(suggestion(other, start, end));
        }
      }
    }
    return suggestions;
  }
}

function suggestion(row: DayRow, startsAt: number, endsAt: number): AvailabilitySuggestion {
  return {
    resourceId: row.resourceId,
    resourceName: row.resourceName,
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(endsAt).toISOString(),
  };
}
