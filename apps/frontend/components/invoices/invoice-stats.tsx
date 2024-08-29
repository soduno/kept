import "@/scss/components/invoices/invoice-stats.scss";

interface InvoiceStat {
  amount: string;
  detail: string;
}

interface InvoiceStatsProps {
  stats: { ready: InvoiceStat; outstanding: InvoiceStat; overdue: InvoiceStat; paid: InvoiceStat };
  month: string;
}

export function InvoiceStats({ stats, month }: InvoiceStatsProps) {
  const cards = [
    { key: "ready", label: "Klar til fakturering", stat: stats.ready, warning: false },
    { key: "outstanding", label: "Udestående", stat: stats.outstanding, warning: false },
    { key: "overdue", label: "Forfaldne", stat: stats.overdue, warning: true },
    { key: "paid", label: `Betalt i ${month}`, stat: stats.paid, warning: false },
  ];

  return (
    <section className="invoice_stats" aria-label="Nøgletal">
      {cards.map((card) => (
        <div key={card.key} className="invoice_stats_card" data-warning={card.warning}>
          <div className="invoice_stats_label">{card.label}</div>
          <div className="invoice_stats_amount">{card.stat.amount}</div>
          <div className="invoice_stats_detail">{card.stat.detail}</div>
        </div>
      ))}
    </section>
  );
}
