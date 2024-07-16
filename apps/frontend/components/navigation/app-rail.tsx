"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { NEW_BOOKING_HREF, PROFILE_HREF } from "@/constants/navigation/navigation.constants";
import { useAppRail } from "@/hooks/navigation/use-app-rail";
import "@/scss/components/navigation/app-rail.scss";

export function AppRail() {
  const {
    sections,
    organizationName,
    userName,
    userInitial,
    roleLabel,
    nextBooking,
    logout,
    loggingOut,
  } = useAppRail();

  return (
    <div className="app_rail">
      <div className="app_rail_brand">
        <span className="app_rail_monogram" aria-hidden="true">
          K
        </span>
        <span className="app_rail_brand_text">
          <span className="app_rail_wordmark">Kept</span>
          <span className="app_rail_organization">{organizationName} ▾</span>
        </span>
      </div>
      <label className="app_rail_search">
        <Icon name="search" size="field" square />
        <input className="app_rail_search_input" aria-label="Søg" placeholder="Søg…" />
        <kbd className="app_rail_search_key">⌘K</kbd>
      </label>
      <Link className="app_rail_cta" href={NEW_BOOKING_HREF}>
        + Ny booking
      </Link>
      <nav className="app_rail_nav" aria-label="Hovedmenu">
        {sections.map((section, index) => (
          <div key={section.title} className="app_rail_section">
            <div className="app_rail_section_title" data-first={index === 0}>
              {section.title}
            </div>
            {section.links.map((link) => (
              <Link
                key={link.href}
                className="app_rail_link"
                href={link.href}
                aria-current={link.current ? "page" : undefined}
              >
                <Icon name={link.icon} size="nav" square />
                <span className="app_rail_link_label">{link.label}</span>
                {link.count !== null && link.count > 0 && (
                  <span className="app_rail_count" data-tone={link.countTone}>
                    {link.count}
                  </span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="app_rail_footer">
        {nextBooking && (
          <div className="app_rail_next">
            <div className="app_rail_next_when">{nextBooking.when}</div>
            <div className="app_rail_next_title">{nextBooking.title}</div>
          </div>
        )}
        <div className="app_rail_user">
          <span className="app_rail_avatar" aria-hidden="true">
            {userInitial}
          </span>
          <Link className="app_rail_user_name" href={PROFILE_HREF}>
            {userName}
            <span className="app_rail_user_role">{roleLabel}</span>
          </Link>
          <Link className="app_rail_settings" href={PROFILE_HREF} aria-label="Indstillinger">
            <Icon name="gear" size="nav" square />
          </Link>
          <button
            className="app_rail_logout"
            type="button"
            aria-label="Log ud"
            onClick={logout}
            disabled={loggingOut}
          >
            <Icon name="log-out" size="nav" square />
          </button>
        </div>
      </div>
    </div>
  );
}
