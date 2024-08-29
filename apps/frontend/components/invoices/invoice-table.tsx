import Link from "next/link";
import type { ChangeEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { StatusPill, type StatusTone } from "@/components/ui/status-pill";
import type { InvoiceTab } from "@/types/invoices";
import "@/scss/components/invoices/invoice-table.scss";

interface InvoiceRow {
  id: string;
  href: string;
  number: string;
  customer: string;
  issued: string;
  due: string;
  statusLabel: string;
  statusTone: StatusTone;
  accounting: string;
  amount: string;
}

interface InvoiceTableProps {
  filters: { value: InvoiceTab; label: string; count: number; selected: boolean }[];
  onFilter: (filter: InvoiceTab) => void;
  search: string;
  onSearch: (event: ChangeEvent<HTMLInputElement>) => void;
  loading: boolean;
  /** Whether a search or a tab narrows the list, which changes what "empty" means. */
  narrowed: boolean;
  rows: InvoiceRow[];
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

export function InvoiceTable({
  filters,
  onFilter,
  search,
  onSearch,
  loading,
  narrowed,
  rows,
  hasMore,
  loadingMore,
  onLoadMore,
}: InvoiceTableProps) {
  return (
    <section className="invoice_table" aria-label="Fakturaliste" aria-busy={loading}>
      <div className="invoice_table_tools">
        <div className="invoice_table_tabs" role="tablist" aria-label="Status">
          {filters.map((filter) => (
            <button
              key={filter.value}
              className="invoice_table_tab"
              type="button"
              role="tab"
              aria-selected={filter.selected}
              onClick={() => onFilter(filter.value)}
            >
              {filter.label} <span className="invoice_table_tab_count">{filter.count}</span>
            </button>
          ))}
        </div>
        <label className="invoice_table_search">
          <Icon name="search" size="field" />
          <input
            className="invoice_table_search_input"
            aria-label="Søg i fakturaer"
            placeholder="Søg nr. eller kunde"
            value={search}
            onChange={onSearch}
          />
        </label>
      </div>
      <div className="invoice_table_scroll">
        <table className="invoice_table_table">
          <thead>
            <tr>
              <th className="invoice_table_head" scope="col">
                Nr.
              </th>
              <th className="invoice_table_head" scope="col">
                Kunde
              </th>
              <th className="invoice_table_head" scope="col">
                Dato
              </th>
              <th className="invoice_table_head" scope="col">
                Forfald
              </th>
              <th className="invoice_table_head" scope="col">
                Status
              </th>
              <th className="invoice_table_head" scope="col">
                Regnskab
              </th>
              <th className="invoice_table_head" data-align="end" scope="col">
                Beløb inkl. moms
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="invoice_table_row">
                <td className="invoice_table_cell" data-weight="strong">
                  <Link className="invoice_table_number" href={row.href}>
                    {row.number}
                  </Link>
                </td>
                <td className="invoice_table_cell">{row.customer}</td>
                <td className="invoice_table_cell" data-tone="muted">
                  {row.issued}
                </td>
                <td className="invoice_table_cell" data-tone="muted">
                  {row.due}
                </td>
                <td className="invoice_table_cell">
                  <StatusPill tone={row.statusTone}>{row.statusLabel}</StatusPill>
                </td>
                <td className="invoice_table_cell" data-tone="soft">
                  {row.accounting}
                </td>
                <td className="invoice_table_cell" data-align="end" data-weight="strong">
                  {row.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && rows.length === 0 && (
          <p className="invoice_table_empty">
            {narrowed
              ? "Ingen fakturaer matcher."
              : "Ingen fakturaer endnu. Opret den første med Ny faktura."}
          </p>
        )}
        {hasMore && (
          <button
            className="invoice_table_more"
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Henter…" : "Vis flere"}
          </button>
        )}
      </div>
    </section>
  );
}
