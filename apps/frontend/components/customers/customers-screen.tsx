"use client";

import { CustomerCard } from "@/components/customers/customer-card";
import { CustomerForm } from "@/components/customers/customer-form";
import { CustomerList } from "@/components/customers/customer-list";
import { ActionButton } from "@/components/ui/action-button";
import { PageHeader } from "@/components/ui/page-header";
import { useCustomers } from "@/hooks/customers/use-customers";
import "@/scss/components/customers/customers-screen.scss";

export function CustomersScreen() {
  const customers = useCustomers();

  return (
    <>
      <PageHeader title="Kunder" subtitle={customers.summary}>
        <ActionButton tone="quiet">Importér CSV</ActionButton>
        <ActionButton tone="primary" onClick={customers.startNew}>
          + Ny kunde
        </ActionButton>
      </PageHeader>
      <div className="customers_screen_body">
        <CustomerList
          search={customers.search}
          onSearch={customers.changeSearch}
          filters={customers.filters}
          onFilter={customers.setFilter}
          loading={customers.loading}
          searching={customers.searching}
          rows={customers.rows}
          onSelect={customers.selectCustomer}
          hasMore={customers.hasMore}
          loadingMore={customers.loadingMore}
          onLoadMore={customers.loadMore}
        />
        {customers.mode === "new" && (
          <CustomerForm
            key="new"
            customer={null}
            onSaved={customers.saved}
            onCancel={customers.closeForm}
          />
        )}
        {customers.mode === "edit" && customers.customer && (
          <CustomerForm
            key={customers.customer.id}
            customer={customers.customer}
            onSaved={customers.saved}
            onCancel={customers.closeForm}
          />
        )}
        {customers.mode === "card" && customers.detail && (
          <CustomerCard detail={customers.detail} onEdit={customers.startEdit} />
        )}
      </div>
    </>
  );
}
