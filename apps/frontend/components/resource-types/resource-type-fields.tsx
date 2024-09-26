import { Icon } from "@/components/ui/icon";
import { FIELD_FLAGS } from "@/constants/resource-types/resource-types.constants";
import type { FieldFlag, FieldRow } from "@/types/resource-types";
import "@/scss/components/resource-types/resource-type-fields.scss";

interface ResourceTypeFieldsProps {
  typeName: string;
  rows: FieldRow[];
  onToggle: (key: string, flag: FieldFlag) => void;
  onDragStart: (key: string) => void;
  onDrop: (key: string) => void;
  onDragEnd: () => void;
  onMenu: (key: string) => void;
  onRemove: (key: string) => void;
}

export function ResourceTypeFields({
  typeName,
  rows,
  onToggle,
  onDragStart,
  onDrop,
  onDragEnd,
  onMenu,
  onRemove,
}: ResourceTypeFieldsProps) {
  return (
    <div className="resource_type_fields">
      <div className="resource_type_fields_top">
        <h2 className="resource_type_fields_heading">Metafelter for {typeName}</h2>
        <span className="resource_type_fields_hint">Træk for at ændre rækkefølge</span>
      </div>
      <div className="resource_type_fields_scroll">
        <div className="resource_type_fields_table">
          <div className="resource_type_fields_head">
            <span />
            <span>Felt</span>
            <span>Type</span>
            <span>Påkrævet</span>
            <span>Filter</span>
            <span>Kunde ser</span>
            <span />
          </div>
          {rows.length === 0 && (
            <p className="resource_type_fields_empty">
              Ingen felter endnu. Tilføj det første fra listen til højre.
            </p>
          )}
          <ol className="resource_type_fields_list">
            {rows.map((row) => (
              <li
                key={row.key}
                className="resource_type_fields_row"
                data-just-added={row.justAdded}
                data-dragging={row.dragging}
                draggable
                onDragStart={() => onDragStart(row.key)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => onDrop(row.key)}
                onDragEnd={onDragEnd}
              >
                <span className="resource_type_fields_grip">
                  <Icon name="grip" size="field" strokeWidth={3.2} />
                </span>
                <div className="resource_type_fields_name">
                  <div className="resource_type_fields_label">{row.label}</div>
                  <div className="resource_type_fields_key">{row.key}</div>
                </div>
                <span className="resource_type_fields_kind">{row.kindLabel}</span>
                {FIELD_FLAGS.map((flag) => (
                  <input
                    key={flag.value}
                    className="resource_type_fields_check"
                    type="checkbox"
                    aria-label={flag.label}
                    checked={row[flag.value]}
                    onChange={() => onToggle(row.key, flag.value)}
                  />
                ))}
                <div className="resource_type_fields_actions">
                  <button
                    className="resource_type_fields_more"
                    type="button"
                    aria-label={`Rediger feltet ${row.label}`}
                    aria-expanded={row.menuOpen}
                    aria-controls={`field-menu-${row.key}`}
                    onClick={() => onMenu(row.key)}
                  >
                    ⋯
                  </button>
                  {row.menuOpen && (
                    <div id={`field-menu-${row.key}`} className="resource_type_fields_menu">
                      <button
                        className="resource_type_fields_menu_item"
                        type="button"
                        onClick={() => onRemove(row.key)}
                      >
                        Slet felt
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
