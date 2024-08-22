import type { AvatarTint } from "@/types/customers";
import "@/scss/components/customers/customer-avatar.scss";

interface CustomerAvatarProps {
  initials: string;
  tint: AvatarTint;
  size: "row" | "card";
}

export function CustomerAvatar({ initials, tint, size }: CustomerAvatarProps) {
  return (
    <span className="customer_avatar" data-tint={tint} data-size={size} aria-hidden="true">
      {initials}
    </span>
  );
}
