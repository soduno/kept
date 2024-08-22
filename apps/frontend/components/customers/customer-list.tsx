import type { ChangeEvent } from "react";
import { CustomerAvatar } from "@/components/customers/customer-avatar";
import { Icon } from "@/components/ui/icon";
import type { CustomerFilter, CustomerRow } from "@/types/customers";
import "@/scss/components/customers/customer-list.scss";

interface CustomerListProps {
  search: string;
  onSearch: (event: ChangeEvent<HTMLInputElement>) => void;
  filters: { value: CustomerFilter; label: string; pressed: boolean }[];
  onFilter: (filter: CustomerFilter) => void;
  loading: boolean;
  /** Whether a search narrows the list, which changes what "empty" means. */
  searching: boolean;
  rows: CustomerRow[];
  onSelect: (customerId: string) => void;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

export function CustomerList({
  search,
  onSearch,
  filters,
  onFilter,
  loading,
  searching,
  rows,
  onSelect,
  hasMore,
  loadingMore,
  onLoadMore,
}: CustomerListProps) {
  return (
    <section className="customer_list" aria-label="Kundeliste">
      <div className="customer_list_tools">
        <label className="customer_list_search">
          <Icon name="search" size="field" />
          <input
            className="customer_list_search_input"
            aria-label="Søg i kunder"
            placeholder="Søg navn, e-mail eller CVR"
            value={search}
            onChange={onSearch}
          />
        </label>
        <fieldset className="customer_list_filter">
          <legend className="customer_list_filter_legend">Filter</legend>
          {filters.map((option) => (
            <button
              key={option.value}
              className="customer_list_filter_option"
              type="button"
              aria-pressed={option.pressed}
              onClick={() => onFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </fieldset>
      </div>
      <div className="customer_list_scroll">
        <table className="customer_list_table">
          <thead>
            <tr>
              <th className="customer_list_head" scope="col">
                Kunde
              </th>
              <th className="customer_list_head" scope="col">
                Type
              </th>
              <th className="customer_list_head" data-align="end" scope="col">
                Bookinger
              </th>
              <th className="customer_list_head" data-align="end" scope="col">
                Omsætning
              </th>
              <th className="customer_list_head" scope="col">
                Sidst
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="customer_list_row" data-selected={row.selected}>
                <td className="customer_list_cell">
                  <div className="customer_list_customer">
                    <CustomerAvatar initials={row.initials} tint={row.tint} size="row" />
                    <button
                      className="customer_list_pick"
                      type="button"
                      aria-pressed={row.selected}
                      onClick={() => onSelect(row.id)}
                    >
                      <b className="customer_list_name">{row.name}</b>
                      <span className="customer_list_email">{row.email}</span>
                    </button>
                  </div>
                </td>
                <td className="customer_list_cell">{row.kindLabel}</td>
                <td className="customer_list_cell" data-align="end">
                  {row.bookingCount}
                </td>
                <td className="customer_list_cell" data-align="end">
                  {row.revenue}
                </td>
                <td className="customer_list_cell" data-tone="muted">
                  {row.lastBooking}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && rows.length === 0 && (
          <p className="customer_list_empty">
            {searching ? "Ingen kunder matcher søgningen." : "Ingen kunder endnu."}
          </p>
        )}
        {hasMore && (
          <button
            className="customer_list_more"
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
