import type { MemberRole } from "@kept/contracts";
import type { NavigationSection } from "@/types/navigation";

export const BOOKINGS_HREF = "/bookings";
export const CUSTOMERS_HREF = "/customers";
export const PRODUCTS_HREF = "/products";
export const NEW_PRODUCT_HREF = "/products/new";
export const RESOURCE_TYPES_HREF = "/resource-types";
export const INVOICES_HREF = "/invoices";
export const NEW_INVOICE_HREF = "/invoices/new";
export const INTEGRATIONS_HREF = "/integrations";

export const NAVIGATION_SECTIONS: NavigationSection[] = [
  {
    title: "Planlægning",
    links: [
      {
        label: "Bookinger",
        href: BOOKINGS_HREF,
        icon: "calendar",
        countKey: "bookingsToday",
        countTone: "quiet",
      },
      { label: "Kunder", href: CUSTOMERS_HREF, icon: "users" },
      { label: "Produkter", href: PRODUCTS_HREF, icon: "package" },
      { label: "Ressourcetyper", href: RESOURCE_TYPES_HREF, icon: "grid-plus" },
    ],
  },
  {
    title: "Økonomi",
    links: [
      {
        label: "Fakturaer",
        href: INVOICES_HREF,
        icon: "file",
        countKey: "invoicesReady",
        countTone: "accent",
      },
      { label: "Integrationer", href: INTEGRATIONS_HREF, icon: "plug" },
    ],
  },
];

export const NEW_BOOKING_HREF = "/bookings/new";
export const PROFILE_HREF = "/profile";

export const NAVIGATION_REFETCH_MS = 60 * 1000;

export const MEMBER_ROLE_LABELS: Record<MemberRole, string> = {
  admin: "Administrator",
  staff: "Medarbejder",
  bookkeeper: "Bogholder",
};
