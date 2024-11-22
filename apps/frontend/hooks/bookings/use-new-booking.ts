"use client";

import type { BookingQuoteBody, ProductOption } from "@kept/contracts";
import { useRouter } from "next/navigation";
import type { ChangeEvent } from "react";
import { QUICK_PERIODS } from "@/constants/bookings/bookings.constants";
import { BOOKINGS_HREF } from "@/constants/navigation/navigation.constants";
import { useBookingDetails } from "@/hooks/bookings/use-booking-details";
import { useBookingLines } from "@/hooks/bookings/use-booking-lines";
import { useBookingQuote } from "@/hooks/bookings/use-booking-quote";
import { useBookingWindow } from "@/hooks/bookings/use-booking-window";
import { useCreateBooking } from "@/hooks/bookings/use-create-booking";
import { useCustomerSearch } from "@/hooks/bookings/use-customer-search";
import { useProductSearch } from "@/hooks/bookings/use-product-search";
import { useCustomerOptions } from "@/hooks/customers/use-customer-options";
import { useProductOptions } from "@/hooks/products/use-product-options";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import {
  formatDayAndTime,
  isValidWindow,
  matchesQuickPeriod,
  timeOptions,
  windowDays,
  windowFrom,
  windowLength,
  windowRange,
  windowSpan,
} from "@/lib/bookings/booking-window";
import { newBookingLineView } from "@/lib/bookings/new-booking-line-view";
import { customerMatches, customerSummary, productMatches } from "@/lib/bookings/search-matches";
import { initials } from "@/lib/customers/customer-view";
import { formatMoney } from "@/lib/format/money";
import type { BookingWindow, NewBookingLine, SummaryRow } from "@/types/bookings";

const TIME_OPTIONS = timeOptions();

/** The lines' products that still exist, in the lines' order. */
function withProducts(lines: NewBookingLine[], products: ProductOption[]) {
  return lines.flatMap((line) => {
    const product = products.find((option) => option.id === line.productId);
    return product ? [{ line, product }] : [];
  });
}

export function useNewBooking(today: string) {
  const router = useRouter();
  const period = useBookingWindow(today);
  const linesState = useBookingLines();
  const customerSearch = useCustomerSearch();
  const productSearch = useProductSearch();
  const details = useBookingDetails();
  const customers = useCustomerOptions().data ?? [];
  const products = useProductOptions().data ?? [];
  const createBooking = useCreateBooking();

  const booked = withProducts(linesState.lines, products);
  const windowOf = (line: NewBookingLine) => (period.perLine ? line.window : period.window);
  const windows = booked.map(({ line }) => windowOf(line));
  const allValid = windows.every(isValidWindow);
  const quoteBody: BookingQuoteBody | null =
    booked.length > 0 && allValid
      ? {
          lines: booked.map(({ line }) => ({
            productId: line.productId,
            quantity: line.quantity,
            ...windowRange(windowOf(line)),
          })),
        }
      : null;
  const quote = useBookingQuote(quoteBody).data;
  const quoteLines = quote && quote.lines.length === booked.length ? quote.lines : [];

  const lines = booked.map(({ line, product }, index) =>
    newBookingLineView(line, product, windowOf(line), quoteLines[index]),
  );
  const customer = customers.find((option) => option.id === customerSearch.customerId) ?? null;
  const span = windowSpan(period.perLine ? windows : [period.window]);
  const clash = lines.some((line) => line.clash);
  const priced = quoteLines.length > 0;

  function lastWindow(): BookingWindow {
    const last = linesState.lines.at(-1);
    return period.perLine && last ? last.window : period.window;
  }

  function moveTo(key: number, isoDateTime: string) {
    const line = linesState.lines.find((candidate) => candidate.key === key);
    if (!line) return;
    if (period.perLine) linesState.moveLineWindow(key, windowFrom(line.window, isoDateTime));
    else period.moveWindow(windowFrom(period.window, isoDateTime));
  }

  function blockReason(): string | null {
    if (!customer) return "Vælg en kunde for at gemme.";
    if (lines.length === 0) return "Tilføj mindst ét produkt.";
    if (!allValid) return "Retur skal være efter udlevering.";
    if (clash) return "Et produkt er optaget i perioden.";
    if (!priced) return "Tjekker ledighed…";
    return null;
  }

  function save() {
    if (!customer || !quoteBody) return;
    createBooking.mutate(
      {
        customerId: customer.id,
        lines: quoteBody.lines,
        internalNote: details.internalNote,
        sendConfirmation: details.sendConfirmation,
      },
      { onSuccess: () => router.push(BOOKINGS_HREF) },
    );
  }

  const summaryRows: SummaryRow[] = [
    { label: "Kunde", value: customer?.name ?? "–" },
    {
      label: "Udlevering",
      value: span
        ? `${period.perLine ? "Første: " : ""}${formatDayAndTime(span.fromDate, span.fromTime)}`
        : "–",
    },
    {
      label: "Retur",
      value: span
        ? `${period.perLine ? "Sidste: " : ""}${formatDayAndTime(span.toDate, span.toTime)}`
        : "–",
    },
  ];

  return {
    customer: customer && {
      name: customer.name,
      initials: initials(customer.name),
      summary: customerSummary(customer),
    },
    customerQuery: customerSearch.query,
    changeCustomerQuery: (event: ChangeEvent<HTMLInputElement>) =>
      customerSearch.setQuery(event.target.value),
    customerMatches: customerMatches(customers, customerSearch.query),
    customerListOpen: customerSearch.query.trim() !== "",
    pickCustomer: customerSearch.pickCustomer,
    clearCustomer: customerSearch.clearCustomer,

    perLine: period.perLine,
    togglePerLine: (perLine: boolean) => {
      if (perLine) linesState.spreadWindow(period.window);
      period.setPerLine(perLine);
    },
    periodBadge:
      period.perLine && span ? `Samlet ${windowDays(span)}` : windowLength(period.window),
    window: period.window,
    changeWindow: period.changeWindow,
    timeOptions: TIME_OPTIONS,
    quickPeriods: QUICK_PERIODS.map((quick) => ({
      ...quick,
      selected: matchesQuickPeriod(period.window, quick),
    })),
    pickQuick: period.pickQuick,

    lines,
    increase: (key: number, quantity: number) => linesState.setQuantity(key, quantity + 1),
    decrease: (key: number, quantity: number) =>
      linesState.setQuantity(key, Math.max(1, quantity - 1)),
    removeLine: linesState.removeLine,
    changeLineWindow: linesState.changeLineWindow,
    moveToFreeTime: (key: number) => {
      const index = lines.findIndex((line) => line.key === key);
      const freeFrom = quoteLines[index]?.busy?.freeFrom;
      if (freeFrom) moveTo(key, freeFrom);
    },
    pickAlternative: (key: number) => {
      const alternative = lines.find((line) => line.key === key)?.alternative;
      if (alternative) linesState.replaceProduct(key, alternative.id);
    },

    productQuery: productSearch.query,
    changeProductQuery: (event: ChangeEvent<HTMLInputElement>) =>
      productSearch.setQuery(event.target.value),
    productMatches: productMatches(products, productSearch.query),
    productListOpen: productSearch.query.trim() !== "",
    addProduct: (productId: string) => {
      linesState.addLine(productId, lastWindow());
      productSearch.setQuery("");
    },

    internalNote: details.internalNote,
    changeNote: (event: ChangeEvent<HTMLTextAreaElement>) =>
      details.setInternalNote(event.target.value),
    sendConfirmation: details.sendConfirmation,
    setSendConfirmation: details.setSendConfirmation,

    summaryRows,
    summaryLines: lines.map((line) => ({
      key: line.key,
      name: line.name,
      calculation: line.calculation,
      total: line.total,
    })),
    vat: quote && priced ? formatMoney(quote.vat) : "–",
    total: quote && priced ? formatMoney(quote.total) : "–",
    blockReason: blockReason(),
    save,
    saving: createBooking.isPending,
    error: createBooking.error && apiErrorMessage(createBooking.error),
  };
}
