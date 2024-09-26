import type { ResourceTypeListItem } from "@/types/resource-types";
import "@/scss/components/resource-types/resource-type-list.scss";

interface ResourceTypeListProps {
  loading: boolean;
  types: ResourceTypeListItem[];
  onSelect: (typeId: string) => void;
  onAdd: () => void;
  adding: boolean;
}

export function ResourceTypeList({
  loading,
  types,
  onSelect,
  onAdd,
  adding,
}: ResourceTypeListProps) {
  return (
    <nav className="resource_type_list" aria-label="Typer" aria-busy={loading}>
      {!loading && types.length === 0 && (
        <p className="resource_type_list_empty">Ingen ressourcetyper endnu.</p>
      )}
      {types.map((resourceType) => (
        <button
          key={resourceType.id}
          className="resource_type_list_item"
          type="button"
          aria-pressed={resourceType.selected}
          onClick={() => onSelect(resourceType.id)}
        >
          <span className="resource_type_list_monogram" data-tone={resourceType.tone}>
            {resourceType.monogram}
          </span>
          <span className="resource_type_list_text">
            <span className="resource_type_list_name">{resourceType.name}</span>
            <span className="resource_type_list_meta">{resourceType.meta}</span>
          </span>
        </button>
      ))}
      <button className="resource_type_list_new" type="button" onClick={onAdd} disabled={adding}>
        {adding ? "Opretter…" : "+ Ny ressourcetype"}
      </button>
    </nav>
  );
}
