"use client";

import { Checkbox } from "@/components/auth/checkbox";
import { InvoicePaper } from "@/components/invoices/invoice-paper";
import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { RadioCard } from "@/components/ui/radio-card";
import { StatusPill } from "@/components/ui/status-pill";
import { useInvoice } from "@/hooks/invoices/use-invoice";
import "@/scss/components/invoices/invoice-view.scss";

export function InvoiceView({ invoiceId }: { invoiceId: string }) {
  const invoice = useInvoice(invoiceId);
  const { view } = invoice;

  if (!view) {
    return (
      <>
        <PageHeader title="Faktura" />
        <div className="invoice_view" aria-busy="true">
          <div className="invoice_view_placeholder" />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={view.title}
        titleAside={<StatusPill tone={view.statusTone}>{view.statusLabel}</StatusPill>}
        back={view.back}
      >
        {view.isDraft && (
          <ActionButton tone="primary" onClick={invoice.send} busy={invoice.sending}>
            {invoice.sending ? "Sender…" : invoice.sendLabel}
          </ActionButton>
        )}
      </PageHeader>
      <FormError message={invoice.error} />
      <div className="invoice_view">
        <InvoicePaper {...view.paper} />
        <aside className="invoice_view_aside">
          <Panel title="Bogføring">
            {view.isDraft ? (
              <>
                {invoice.systems.map((system) => (
                  <RadioCard
                    key={system.key}
                    name="accounting-system"
                    title={system.title}
                    detail={system.detail}
                    checked={system.selected}
                    onSelect={system.select}
                  />
                ))}
                <Checkbox
                  name="create-customer"
                  checked={invoice.createCustomer}
                  onChange={invoice.setCreateCustomer}
                >
                  Opret kunden, hvis den ikke findes
                </Checkbox>
                <Checkbox
                  name="email-customer"
                  checked={invoice.emailCustomer}
                  onChange={invoice.setEmailCustomer}
                >
                  Send fakturaen på e-mail til kunden
                </Checkbox>
              </>
            ) : (
              <p className="invoice_view_issued">Fakturaen er udstedt og kan ikke ændres.</p>
            )}
          </Panel>
          <Panel title="Detaljer">
            <dl className="invoice_view_details">
              {view.details.map((detail) => (
                <div key={detail.label} className="invoice_view_detail">
                  <dt className="invoice_view_detail_label">{detail.label}</dt>
                  <dd className="invoice_view_detail_value">{detail.value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel title="Historik">
            <ul className="invoice_view_history">
              {view.history.map((entry) => (
                <li key={entry.id}>{entry.text}</li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
    </>
  );
}
