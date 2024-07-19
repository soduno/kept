import "@/scss/components/ui/radio-card.scss";

interface RadioCardProps {
  name: string;
  title: string;
  detail: string;
  checked: boolean;
  onSelect: () => void;
}

export function RadioCard({ name, title, detail, checked, onSelect }: RadioCardProps) {
  return (
    <label className="radio_card">
      <input
        className="radio_card_input"
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
      />
      <span className="radio_card_text">
        <b className="radio_card_title">{title}</b>
        <span className="radio_card_detail">{detail}</span>
      </span>
    </label>
  );
}
