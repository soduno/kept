-- AlterEnum
ALTER TYPE "invoice_event_kind" ADD VALUE 'issued';

-- AlterTable
ALTER TABLE "invoice_lines" ADD COLUMN     "vat_rate_percent" INTEGER NOT NULL DEFAULT 25;

-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "note" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "order_number" TEXT,
ADD COLUMN     "payment_terms" "payment_terms" NOT NULL DEFAULT 'net_8',
ADD COLUMN     "reference" TEXT;

-- Danish VAT is 25 % or exempt; a line carries its own rate so one invoice can mix them.
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_vat_rate_check"
  CHECK (vat_rate_percent IN (0, 25));
