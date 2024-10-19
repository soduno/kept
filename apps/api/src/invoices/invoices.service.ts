import {
  BOOKING_TIME_ZONE,
  type ConnectableProvider,
  INVOICE_LINE_UNITS,
  type InvoiceBookingDto,
  type InvoiceBookingsQuery,
  type InvoiceDto,
  type InvoiceEvent,
  type InvoiceLineUnit,
  type InvoiceListItemDto,
  type InvoiceNumberDto,
  type InvoiceParty,
  type InvoicesSummaryDto,
  type InvoiceVatRate,
  type IsoDate,
  invoiceDueDate,
  invoiceTotals,
  type Page,
  type SaveInvoiceBody,
  type SendInvoiceBody,
  StoredInvoiceParty,
} from "@kept/contracts";
import type { Invoice } from "@kept/db";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { STANDARD_VAT_PERCENT } from "../bookings/bookings.constants.js";
import { productSummary } from "../bookings/product-summary.js";
import { fromIsoDate, toIsoDate } from "../common/iso-date.js";
import { toPage } from "../common/to-page.js";
import { isConnectable } from "../integrations/accounting-adapters.js";
import { IntegrationsService } from "../integrations/integrations.service.js";
import { MailService } from "../mail/mail.service.js";
import {
  INVOICE_NUMBER_DIGITS,
  PAYMENT_REFERENCE_NOTE,
  PROVIDER_NAMES,
} from "./invoices.constants.js";
import {
  InvoicesRepository,
  type InvoiceWithParts,
  type IssuedInvoice,
  type ParsedInvoiceQuery,
  type SellerOrganization,
} from "./invoices.repository.js";

const ISO_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: BOOKING_TIME_ZONE });
const BOOKING_TIME = new Intl.DateTimeFormat("da-DK", {
  timeZone: BOOKING_TIME_ZONE,
  dateStyle: "short",
  timeStyle: "short",
});

function today(): IsoDate {
  return ISO_DATE.format(new Date());
}

function vatRate(percent: number): InvoiceVatRate {
  return percent === 0 ? 0 : 25;
}

function lineUnit(unit: string): InvoiceLineUnit {
  return INVOICE_LINE_UNITS.find((known) => known === unit) ?? "stk.";
}

/** The rate every line shares, or null when they mix rates (or there are none). */
function sharedRate(lines: { vatRatePercent: InvoiceVatRate }[]): InvoiceVatRate | null {
  const [first, ...rest] = lines;
  if (!first) return null;
  const shared = rest.every((line) => line.vatRatePercent === first.vatRatePercent);
  return shared ? first.vatRatePercent : null;
}

function addressLines(address: string | null, postalCity: string | null): string[] {
  return [address, postalCity].filter((line): line is string => Boolean(line));
}

function seller(organization: SellerOrganization): InvoiceParty {
  return {
    name: organization.name,
    attention: null,
    addressLines: addressLines(organization.address, organization.postalCity),
    vatNumber: organization.cvr,
    email: organization.invoiceEmail,
  };
}

function paymentInstructions(organization: SellerOrganization): string[] {
  const { bankRegNumber, bankAccountNumber } = organization;
  const bank =
    bankRegNumber && bankAccountNumber
      ? [`Reg.nr. ${bankRegNumber} · Kontonr. ${bankAccountNumber}`]
      : [];
  return [...bank, PAYMENT_REFERENCE_NOTE];
}

function eventText(event: InvoiceWithParts["events"][number]): string {
  switch (event.kind) {
    case "created":
      return "Kladde oprettet";
    case "booked":
      return `Bogført i ${event.actor}`;
    case "sent":
      return `Sendt til ${event.actor}`;
    case "issued":
      return "Udstedt som PDF";
    case "paid":
      return "Betalt";
  }
}

function isOpen(invoice: Invoice): boolean {
  return invoice.status === "booked" || invoice.status === "sent";
}

function toListItem(invoice: Invoice, day: IsoDate): InvoiceListItemDto {
  const dueOn = toIsoDate(invoice.dueOn);
  return {
    id: invoice.id,
    number: invoice.number,
    status: invoice.status,
    overdue: isOpen(invoice) && dueOn < day,
    customerId: invoice.customerId,
    customerName: invoice.customerName,
    issuedOn: toIsoDate(invoice.issuedOn),
    dueOn,
    total: invoice.total,
    accountingProvider: invoice.accountingProvider,
  };
}

@Injectable()
export class InvoicesService {
  constructor(
    private readonly invoicesRepository: InvoicesRepository,
    private readonly integrations: IntegrationsService,
    private readonly mail: MailService,
  ) {}

  async list(organizationId: string, query: ParsedInvoiceQuery): Promise<Page<InvoiceListItemDto>> {
    const day = today();
    const rows = await this.invoicesRepository.list(organizationId, query, fromIsoDate(day));
    return toPage(rows, query.limit, (row) => toListItem(row, day));
  }

  async summary(organizationId: string): Promise<InvoicesSummaryDto> {
    const row = await this.invoicesRepository.summary(organizationId);
    return {
      ready: { amount: row.readyAmount, count: row.readyCount },
      outstanding: { amount: row.openAmount, count: row.openCount },
      overdue: { amount: row.overdueAmount, count: row.overdueCount },
      paidThisMonth: { amount: row.paidAmount, count: row.paidCount },
      counts: {
        all: row.all,
        draft: row.draft,
        sent: row.openCount - row.overdueCount,
        overdue: row.overdueCount,
        paid: row.paid,
      },
    };
  }

  /** The number the next draft gets; not reserved, so a concurrent draft may take it. */
  async nextNumber(organizationId: string): Promise<InvoiceNumberDto> {
    const organization = await this.invoicesRepository.organization(organizationId);
    const year = Number(today().slice(0, 4));
    const sequence =
      organization.invoiceSequenceYear === year ? organization.invoiceSequence + 1 : 1;
    return { number: `${year}-${String(sequence).padStart(INVOICE_NUMBER_DIGITS, "0")}` };
  }

  /** Each ready booking becomes one line: its price without VAT, at its own rate. */
  async readyBookings(
    organizationId: string,
    query: InvoiceBookingsQuery,
  ): Promise<InvoiceBookingDto[]> {
    const bookings = await this.invoicesRepository.readyBookings(
      organizationId,
      query.customerId,
      query.invoiceId ?? null,
    );
    return bookings.map((booking) => {
      const products = productSummary(booking.lines);
      return {
        id: booking.id,
        title: booking.title,
        products,
        startsAt: booking.startsAt.toISOString(),
        endsAt: booking.endsAt.toISOString(),
        total: booking.total,
        lines: [
          {
            bookingId: booking.id,
            description: `${products} · ${BOOKING_TIME.format(booking.startsAt)}`,
            quantity: 1,
            unit: "stk.",
            unitPrice: booking.subtotal,
            vatRatePercent: vatRate(booking.vatRatePercent),
          },
        ],
      };
    });
  }

  async get(organizationId: string, id: string): Promise<InvoiceDto> {
    const [invoice, organization] = await Promise.all([
      this.invoicesRepository.find(organizationId, id),
      this.invoicesRepository.organization(organizationId),
    ]);
    if (!invoice) throw new NotFoundException("invoice_not_found");
    return this.toDto(invoice, organization);
  }

  async create(organizationId: string, body: SaveInvoiceBody): Promise<InvoiceDto> {
    const [organization, customer] = await Promise.all([
      this.invoicesRepository.organization(organizationId),
      this.invoicesRepository.customer(organizationId, body.customerId),
    ]);
    if (!customer) throw new NotFoundException("customer_not_found");

    const totals = invoiceTotals(body.lines);
    const due = invoiceDueDate(body.issuedOn, body.paymentTerms);
    const id = await this.invoicesRepository.createDraft({
      organizationId,
      customerId: customer.id,
      customerName: customer.name,
      year: Number(body.issuedOn.slice(0, 4)),
      issuedOn: fromIsoDate(body.issuedOn),
      dueOn: fromIsoDate(due.dueOn),
      paymentTerms: body.paymentTerms,
      paymentTermsDays: due.days,
      reference: body.reference,
      orderNumber: body.orderNumber,
      note: body.note,
      seller: seller(organization),
      buyer: {
        name: customer.name,
        attention: body.reference,
        addressLines: addressLines(customer.address, customer.postalCity),
        vatNumber: customer.cvr,
        email: customer.email,
      },
      ...totals,
      vatRatePercent: sharedRate(body.lines) ?? STANDARD_VAT_PERCENT,
      bookingIds: body.bookingIds,
      lines: body.lines,
    });
    return this.get(organizationId, id);
  }

  /**
   * Issues a draft: booked in the accounting system when one is given, e-mailed when asked.
   * With neither, it is issued for the user to hand over as a PDF.
   */
  async send(organizationId: string, id: string, body: SendInvoiceBody): Promise<InvoiceDto> {
    const invoice = await this.invoicesRepository.find(organizationId, id);
    if (!invoice) throw new NotFoundException("invoice_not_found");

    const email = StoredInvoiceParty.parse(invoice.buyer).email;
    if (body.delivery === "email" && !email) {
      throw new BadRequestException("customer_without_email");
    }
    const recipient = body.delivery === "email" ? email : null;
    const provider = body.integrationProvider;
    const accountingContact =
      provider && isConnectable(provider) ? await this.book(invoice, provider) : null;

    const events: IssuedInvoice["events"] = [];
    if (provider) events.push({ kind: "booked", actor: PROVIDER_NAMES[provider] });
    if (recipient) events.push({ kind: "sent", actor: recipient });
    if (events.length === 0) events.push({ kind: "issued", actor: null });

    await this.invoicesRepository.issue(invoice, {
      status: provider && !recipient ? "booked" : "sent",
      accountingProvider: provider,
      booked: provider !== null,
      sent: recipient !== null,
      events,
      accountingContact,
    });

    if (recipient) {
      setImmediate(() => void this.mail.sendInvoice(recipient, invoice.number));
    }
    return this.get(organizationId, id);
  }

  /**
   * Books the draft in the accounting system before it is issued here, so a refusal leaves it
   * a draft. Answers the customer's contact there, to reuse on the next invoice.
   */
  private async book(
    invoice: InvoiceWithParts,
    provider: ConnectableProvider,
  ): Promise<IssuedInvoice["accountingContact"]> {
    if (invoice.status !== "draft") throw new ConflictException("invoice_not_draft");

    const contact = await this.invoicesRepository.customerContact(invoice.customerId);
    const booked = await this.integrations.bookInvoice(invoice.organizationId, provider, {
      number: invoice.number,
      issuedOn: toIsoDate(invoice.issuedOn),
      dueOn: toIsoDate(invoice.dueOn),
      note: invoice.note,
      buyer: StoredInvoiceParty.parse(invoice.buyer),
      contactId: contact.accountingProvider === provider ? contact.accountingId : null,
      lines: invoice.lines.map((line) => ({
        description: line.description,
        quantity: line.quantity.toNumber(),
        unit: lineUnit(line.unit),
        unitPrice: line.unitPrice,
        vatRatePercent: line.vatRatePercent,
      })),
    });
    return { provider, id: booked.contactId };
  }

  private toDto(invoice: InvoiceWithParts, organization: SellerOrganization): InvoiceDto {
    const lines = invoice.lines.map((line) => ({
      id: line.id,
      bookingId: line.bookingId,
      description: line.description,
      quantity: line.quantity.toNumber(),
      unit: lineUnit(line.unit),
      unitPrice: line.unitPrice,
      amount: line.amount,
      vatRatePercent: vatRate(line.vatRatePercent),
    }));
    const [firstBooking] = invoice.bookings;
    const history: InvoiceEvent[] = invoice.events.map((event) => ({
      id: event.id,
      at: event.at.toISOString(),
      text: eventText(event),
    }));

    return {
      id: invoice.id,
      number: invoice.number,
      status: invoice.status,
      issuedOn: toIsoDate(invoice.issuedOn),
      dueOn: toIsoDate(invoice.dueOn),
      paymentTerms: invoice.paymentTerms,
      paymentTermsDays: invoice.paymentTermsDays,
      currency: invoice.currency,
      customerId: invoice.customerId,
      bookingId: firstBooking?.id ?? null,
      bookingTitle: firstBooking?.title ?? null,
      bookingCount: invoice.bookings.length,
      bookingIds: invoice.bookings.map((booking) => booking.id),
      reference: invoice.reference,
      orderNumber: invoice.orderNumber,
      note: invoice.note,
      seller: StoredInvoiceParty.parse(invoice.seller),
      customer: StoredInvoiceParty.parse(invoice.buyer),
      lines,
      subtotal: invoice.subtotal,
      vatRatePercent: sharedRate(lines),
      vat: invoice.vat,
      total: invoice.total,
      paymentInstructions: paymentInstructions(organization),
      history,
    };
  }
}
