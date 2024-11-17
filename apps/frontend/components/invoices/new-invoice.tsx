"use client";

import { InvoiceLineEditor } from "@/components/invoices/invoice-line-editor";
import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { FormField } from "@/components/ui/form-field";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { useNewInvoice } from "@/hooks/invoices/use-new-invoice";
import "@/scss/components/invoices/new-invoice.scss";

export function NewInvoice({ today, customerId }: { today: string; customerId: string }) {
  const invoice = useNewInvoice(today, customerId);

  return (
    <>
      <PageHeader
        title="Ny faktura"
        titleAside={<span className="page_header_title_note">{invoice.number}</span>}
        back={invoice.back}
      >
        <ActionButton
          tone="quiet"
          onClick={invoice.saveDraft}
          disabled={!invoice.canSave || invoice.sending}
          busy={invoice.savingDraft}
        >
          {invoice.savingDraft ? "Gemmer…" : "Gem kladde"}
        </ActionButton>
      </PageHeader>
      <FormError message={invoice.error} />
      <div className="new_invoice">
        <div className="new_invoice_main">
          <Panel title="Kunde og datoer">
            <div className="new_invoice_grid" data-columns="3">
              <FormField id="invoice-customer" label="Kunde">
                <select
                  id="invoice-customer"
                  className="form_field_control"
                  value={invoice.customerId}
                  onChange={invoice.changeCustomer}
                >
                  <option value="">Vælg kunde…</option>
                  {invoice.customerOptions.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField id="invoice-date" label="Fakturadato">
                <input
                  id="invoice-date"
                  className="form_field_control"
                  type="date"
                  value={invoice.issuedOn}
                  onChange={invoice.changeField("issuedOn")}
                />
              </FormField>
              <FormField id="invoice-terms" label="Betalingsbetingelser">
                <select
                  id="invoice-terms"
                  className="form_field_control"
                  value={invoice.terms}
                  onChange={invoice.changeTerms}
                >
                  {invoice.termOptions.map((terms) => (
                    <option key={terms.value} value={terms.value}>
                      {terms.label}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            {invoice.customer && (
              <div className="new_invoice_strip">
                <span>
                  <b>{invoice.customer.name}</b>
                  {invoice.customer.address && ` · ${invoice.customer.address}`}
                </span>
                <span>{invoice.customer.identification}</span>
                <span className="new_invoice_due">
                  Forfald: <b>{invoice.due}</b>
                </span>
              </div>
            )}
          </Panel>

          <Panel
            title={
              invoice.customer
                ? `Ufakturerede bookinger for ${invoice.customer.name}`
                : "Ufakturerede bookinger"
            }
            aside={<span className="new_invoice_hint">Valgte bookinger lægges på som linjer</span>}
          >
            {invoice.bookings.length > 0 ? (
              <div className="new_invoice_bookings">
                {invoice.bookings.map((booking) => (
                  <label key={booking.id} className="new_invoice_booking">
                    <input
                      className="new_invoice_booking_check"
                      type="checkbox"
                      checked={booking.picked}
                      onChange={booking.toggle}
                    />
                    <span className="new_invoice_booking_text">
                      <b className="new_invoice_booking_title">{booking.title}</b>
                      <span className="new_invoice_booking_when">{booking.when}</span>
                    </span>
                    <span className="new_invoice_booking_amount">{booking.amount}</span>
                  </label>
                ))}
              </div>
            ) : (
              !invoice.bookingsLoading && (
                <p className="new_invoice_empty">
                  {invoice.customerPicked
                    ? "Ingen ufakturerede bookinger. Tilføj linjer manuelt herunder."
                    : "Vælg en kunde for at se deres ufakturerede bookinger."}
                </p>
              )
            )}
          </Panel>

          <InvoiceLineEditor
            lines={invoice.lines}
            units={invoice.units}
            vatRates={invoice.vatRates}
            onEdit={invoice.editLine}
            onRemove={invoice.removeLine}
            onAddBlank={invoice.addBlankLine}
            products={invoice.products}
            onAddProduct={invoice.addProduct}
          />

          <section className="new_invoice_extra">
            <div className="new_invoice_grid" data-columns="2">
              <FormField id="invoice-reference" label="Jeres reference">
                <input
                  id="invoice-reference"
                  className="form_field_control"
                  placeholder="Valgfri"
                  value={invoice.reference}
                  onChange={invoice.changeField("reference")}
                />
              </FormField>
              <FormField id="invoice-order" label="Ordre- / PO-nummer">
                <input
                  id="invoice-order"
                  className="form_field_control"
                  placeholder="Valgfri"
                  value={invoice.orderNumber}
                  onChange={invoice.changeField("orderNumber")}
                />
              </FormField>
            </div>
            <FormField id="invoice-message" label="Besked på fakturaen">
              <textarea
                id="invoice-message"
                className="form_field_control"
                value={invoice.note}
                onChange={invoice.changeField("note")}
              />
            </FormField>
          </section>
        </div>

        <aside className="new_invoice_aside">
          <Panel title="Total">
            <div className="new_invoice_sum">
              <span>Subtotal ekskl. moms</span>
              <span>{invoice.subtotal}</span>
            </div>
            <div className="new_invoice_sum" data-tone="muted">
              <span>Moms</span>
              <span>{invoice.vat}</span>
            </div>
            <div className="new_invoice_rule" />
            <div className="new_invoice_grand">
              <span className="new_invoice_grand_label">I alt {invoice.currency}</span>
              <span className="new_invoice_grand_amount">{invoice.total}</span>
            </div>
          </Panel>
          <Panel title="Bogføring og afsendelse">
            <FormField id="invoice-book-in" label="Bogfør i">
              <select
                id="invoice-book-in"
                className="form_field_control"
                value={invoice.bookIn}
                onChange={invoice.changeBookIn}
              >
                {invoice.bookInOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="invoice-send-as" label="Send som">
              <select
                id="invoice-send-as"
                className="form_field_control"
                value={invoice.sendAs}
                onChange={invoice.changeDelivery}
              >
                {invoice.sendAsOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="new_invoice_recipient">
              Til: <b>{invoice.recipient}</b>
            </div>
            <button
              className="new_invoice_send"
              type="button"
              disabled={!invoice.canSave || invoice.savingDraft || invoice.sending}
              aria-busy={invoice.sending}
              onClick={invoice.send}
            >
              {invoice.sending
                ? "Sender…"
                : invoice.canSave
                  ? invoice.sendLabel
                  : "Vælg kunde og tilføj linjer"}
            </button>
            <p className="new_invoice_note">Bogførte fakturaer kan ikke slettes, kun krediteres.</p>
          </Panel>
        </aside>
      </div>
    </>
  );
}
