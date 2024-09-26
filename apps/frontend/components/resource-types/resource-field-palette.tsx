import type { AttributeKind } from "@kept/contracts";
import "@/scss/components/resource-types/resource-field-palette.scss";

interface ResourceFieldPaletteProps {
  typeName: string;
  kinds: readonly { value: AttributeKind; label: string }[];
  onAdd: (kind: AttributeKind) => void;
}

export function ResourceFieldPalette({ typeName, kinds, onAdd }: ResourceFieldPaletteProps) {
  return (
    <aside className="resource_field_palette" aria-label="Felttyper">
      <div className="resource_field_palette_panel">
        <h2 className="resource_field_palette_heading">Tilføj felt</h2>
        <p className="resource_field_palette_hint">Klik for at tilføje til {typeName}.</p>
        <div className="resource_field_palette_grid">
          {kinds.map((kind) => (
            <button
              key={kind.value}
              className="resource_field_palette_kind"
              type="button"
              onClick={() => onAdd(kind.value)}
            >
              + {kind.label}
            </button>
          ))}
        </div>
      </div>
      <div className="resource_field_palette_help">
        <b className="resource_field_palette_help_title">Sådan bruges felterne</b>
        <br />
        Felterne vises når du opretter en ressource af typen, som filtre i bookingoversigten og i
        online booking, hvis kunden må se dem.
      </div>
    </aside>
  );
}
