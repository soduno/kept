"use client";

import { type ReactNode, useState } from "react";
import { BrandMark } from "@/components/auth/brand-mark";
import { AppRail } from "@/components/navigation/app-rail";
import "@/scss/components/navigation/app-shell.scss";

export function AppShell({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="app_shell">
      <header className="app_shell_top">
        <BrandMark />
        <button
          type="button"
          className="app_shell_toggle"
          aria-expanded={expanded}
          aria-controls="app-navigation"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="app_shell_menu">
            {expanded ? "Luk" : "Menu"}
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeWidth="2"
                strokeLinecap="round"
                d={expanded ? "M5 5l14 14M5 19 19 5" : "M3 5h18M3 12h18M3 19h18"}
              />
            </svg>
          </span>
        </button>
      </header>
      <aside
        id="app-navigation"
        className="app_shell_aside"
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("a[href]"))
            setExpanded(false);
        }}
      >
        <AppRail />
      </aside>
      <main className="app_shell_main">{children}</main>
    </div>
  );
}
