import "@/scss/components/invoices/invoice-paper.scss";

interface InvoicePaperProps {
  seller: { name: string; lines: string[] };
  number: string;
  issued: string;
  due: string;
  terms: string;
  customerName: string;
  billTo: string[];
  lines: {
    id: string;
    description: string;
    quantity: string;
    unit: string;
    unitPrice: string;
    amount: string;
  }[];
  subtotal: string;
  vatLabel: string;
  vat: string;
  total: string;
  currency: string;
  note: string;
  paymentLines: string[];
}

export function InvoicePaper(props: InvoicePaperProps) {
  return (
    <article className="invoice_paper" aria-label="Fakturaforhåndsvisning">
      <div className="invoice_paper_top">
        <div>
          <div className="invoice_paper_seller">{props.seller.name}</div>
          <div className="invoice_paper_address">
            {props.seller.lines.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>
        <div className="invoice_paper_meta">
          <div className="invoice_paper_heading">Faktura</div>
          <div>
            Fakturanr. <b>{props.number}</b>
          </div>
          <div>
            Fakturadato <b>{props.issued}</b>
          </div>
          <div>
            Betalingsfrist <b>{props.due}</b> ({props.terms})
          </div>
        </div>
      </div>
      <div className="invoice_paper_bill_to">
        <div className="invoice_paper_eyebrow">Faktureres til</div>
        <b>{props.customerName}</b>
        {props.billTo.map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
      <table className="invoice_paper_lines">
        <thead>
          <tr>
            <th className="invoice_paper_head" scope="col">
              Beskrivelse
            </th>
            <th className="invoice_paper_head" data-align="end" scope="col">
              Antal
            </th>
            <th className="invoice_paper_head" data-align="end" scope="col">
              Enhed
            </th>
            <th className="invoice_paper_head" data-align="end" scope="col">
              Pris
            </th>
            <th className="invoice_paper_head" data-align="end" scope="col">
              Beløb
            </th>
          </tr>
        </thead>
        <tbody>
          {props.lines.map((line) => (
            <tr key={line.id}>
              <td className="invoice_paper_cell">{line.description}</td>
              <td className="invoice_paper_cell" data-align="end">
                {line.quantity}
              </td>
              <td className="invoice_paper_cell" data-align="end">
                {line.unit}
              </td>
              <td className="invoice_paper_cell" data-align="end">
                {line.unitPrice}
              </td>
              <td className="invoice_paper_cell" data-align="end">
                {line.amount}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="invoice_paper_totals">
        <div className="invoice_paper_total">
          <dt>Subtotal ekskl. moms</dt>
          <dd>{props.subtotal}</dd>
        </div>
        <div className="invoice_paper_total">
          <dt>{props.vatLabel}</dt>
          <dd>{props.vat}</dd>
        </div>
        <div className="invoice_paper_total" data-grand="true">
          <dt>I alt {props.currency}</dt>
          <dd>{props.total}</dd>
        </div>
      </dl>
      <div className="invoice_paper_footer">
        {props.note && <p className="invoice_paper_note">{props.note}</p>}
        {props.paymentLines.map((line) => (
          <div key={line}>{line}</div>
        ))}
        Ved betaling efter forfald tillægges rente iht. renteloven.
      </div>
    </article>
  );
}
