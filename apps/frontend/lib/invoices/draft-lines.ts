import {
  INVOICE_LINE_UNITS,
  type InvoiceLineInput,
  invoiceLineAmount,
  invoiceTotals,
} from "@kept/contracts";
import type { DraftLine } from "@/types/invoices";

const ORE_PER_KRONE = 100;

/** A line from a booking or a product, as the editor holds it. */
export function draftLine(key: string, line: InvoiceLineInput): DraftLine {
  return {
    key,
    bookingId: line.bookingId,
    description: line.description,
    quantity: String(line.quantity),
    unit: line.unit,
    unitPrice: String(line.unitPrice / ORE_PER_KRONE),
    vatRate: String(line.vatRatePercent),
  };
}

/** The line as the API takes it; a field left empty or half typed counts as zero. */
export function lineInput(line: DraftLine): InvoiceLineInput {
  return {
    bookingId: line.bookingId,
    description: line.description.trim(),
    quantity: Number(line.quantity) || 0,
    unit: INVOICE_LINE_UNITS.find((unit) => unit === line.unit) ?? "stk.",
    unitPrice: Math.round((Number(line.unitPrice) || 0) * ORE_PER_KRONE),
    vatRatePercent: line.vatRate === "0" ? 0 : 25,
  };
}

/** A line the API will take: described, with a quantity above zero. */
export function isCompleteLine(line: InvoiceLineInput): boolean {
  return line.description !== "" && line.quantity > 0;
}

export function draftLineAmount(line: DraftLine): number {
  return invoiceLineAmount(lineInput(line));
}

export function draftTotals(lines: DraftLine[]) {
  return invoiceTotals(lines.map(lineInput));
}
