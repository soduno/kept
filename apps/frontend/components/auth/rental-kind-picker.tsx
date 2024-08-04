import type { RentalKind, RentalKindChip } from "@/types/auth";
import "@/scss/components/auth/rental-kind-picker.scss";

interface RentalKindPickerProps {
  chips: RentalKindChip[];
  onToggle: (kind: RentalKind) => void;
}

export function RentalKindPicker({ chips, onToggle }: RentalKindPickerProps) {
  return (
    <div className="rental_kind_picker">
      {chips.map((chip) => (
        <button
          key={chip.kind}
          className="rental_kind_picker_chip"
          type="button"
          aria-pressed={chip.pressed}
          onClick={() => onToggle(chip.kind)}
        >
          {chip.kind}
        </button>
      ))}
    </div>
  );
}
