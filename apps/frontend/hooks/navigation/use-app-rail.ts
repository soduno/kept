"use client";

import { usePathname } from "next/navigation";
import {
  MEMBER_ROLE_LABELS,
  NAVIGATION_SECTIONS,
} from "@/constants/navigation/navigation.constants";
import { useLogout } from "@/hooks/auth/use-logout";
import { useSession } from "@/hooks/auth/use-session";
import { useNavigation } from "@/hooks/navigation/use-navigation";
import { nextBookingWhen } from "@/lib/navigation/next-booking-when";
import type { NavigationSectionView } from "@/types/navigation";

export function useAppRail() {
  const pathname = usePathname();
  const { data: me } = useSession();
  const navigation = useNavigation();
  const logout = useLogout();
  const counts = navigation.data;
  const nextBooking = counts?.nextBooking;

  const sections: NavigationSectionView[] = NAVIGATION_SECTIONS.map((section) => ({
    title: section.title,
    links: section.links.map((link) => ({
      ...link,
      current: isCurrent(pathname, link.href),
      count: link.countKey && counts ? counts[link.countKey] : null,
    })),
  }));

  return {
    sections,
    organizationName: me?.organization.name ?? "",
    userName: me?.firstName ?? "",
    userInitial: me?.firstName.charAt(0).toUpperCase() ?? "",
    roleLabel: me ? MEMBER_ROLE_LABELS[me.role] : "",
    nextBooking: nextBooking && {
      when: `Næste booking · ${nextBookingWhen(nextBooking.startsAt, navigation.dataUpdatedAt)}`,
      title: `${nextBooking.title} · ${nextBooking.resourceName}`,
    },
    logout: () => logout.mutate(),
    loggingOut: logout.isPending,
  };
}

/** A section stays current on its sub-pages, so /bookings/new still marks Bookinger. */
function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
