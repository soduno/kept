"use client";

import { ResourceFieldPalette } from "@/components/resource-types/resource-field-palette";
import { ResourceTypeFields } from "@/components/resource-types/resource-type-fields";
import { ResourceTypeList } from "@/components/resource-types/resource-type-list";
import { ResourceTypePrices } from "@/components/resource-types/resource-type-prices";
import { ResourceTypeRules } from "@/components/resource-types/resource-type-rules";
import { ResourceTypeSettings } from "@/components/resource-types/resource-type-settings";
import { ActionButton } from "@/components/ui/action-button";
import { FormError } from "@/components/ui/form-error";
import { PageHeader } from "@/components/ui/page-header";
import { useResourceTypes } from "@/hooks/resource-types/use-resource-types";
import "@/scss/components/resource-types/resource-types-screen.scss";

export function ResourceTypesScreen() {
  const {
    loading,
    types,
    selectType,
    addType,
    adding,
    draft,
    rentalModes,
    unitModes,
    setName,
    setRentalMode,
    setUnitMode,
    priceUnits,
    togglePriceUnit,
    setMinRentalDays,
    deposit,
    setDepositKroner,
    turnaroundOptions,
    setTurnaroundMinutes,
    fieldRows,
    fieldKinds,
    addField,
    toggleFlag,
    startDrag,
    dropOn,
    endDrag,
    toggleMenu,
    removeField,
    canSave,
    saving,
    saveLabel,
    save,
    error,
  } = useResourceTypes();

  return (
    <>
      <PageHeader
        title="Ressourcetyper"
        subtitle="Bestem selv, hvad du udlejer. Hver type får sine egne felter."
      >
        <ActionButton tone="primary" onClick={save} disabled={!canSave} busy={saving}>
          {saveLabel}
        </ActionButton>
      </PageHeader>
      <FormError message={error} />
      <div className="resource_types_screen_body">
        <ResourceTypeList
          loading={loading}
          types={types}
          onSelect={selectType}
          onAdd={addType}
          adding={adding}
        />
        {draft && (
          <>
            <section className="resource_types_screen_main">
              <ResourceTypeSettings
                draft={draft}
                rentalModes={rentalModes}
                unitModes={unitModes}
                onName={setName}
                onRentalMode={setRentalMode}
                onUnitMode={setUnitMode}
              />
              <ResourceTypeFields
                typeName={draft.name}
                rows={fieldRows}
                onToggle={toggleFlag}
                onDragStart={startDrag}
                onDrop={dropOn}
                onDragEnd={endDrag}
                onMenu={toggleMenu}
                onRemove={removeField}
              />
              <ResourceTypePrices
                typeName={draft.name}
                units={priceUnits}
                onToggle={togglePriceUnit}
              />
              <ResourceTypeRules
                typeName={draft.name}
                rules={draft.rules}
                deposit={deposit}
                turnaroundOptions={turnaroundOptions}
                onMinRentalDays={setMinRentalDays}
                onDeposit={setDepositKroner}
                onTurnaround={setTurnaroundMinutes}
              />
            </section>
            <ResourceFieldPalette typeName={draft.name} kinds={fieldKinds} onAdd={addField} />
          </>
        )}
      </div>
    </>
  );
}
