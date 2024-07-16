import Link from "next/link";
import type { ReactNode } from "react";
import "@/scss/components/ui/page-header.scss";

interface PageHeaderProps {
  title: string;
  /** Set beside the title, e.g. a status pill or the invoice number. */
  titleAside?: ReactNode;
  subtitle?: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}

export function PageHeader({ title, titleAside, subtitle, back, children }: PageHeaderProps) {
  return (
    <header className="page_header">
      <div>
        {back && (
          <Link className="page_header_back" href={back.href}>
            ‹ {back.label}
          </Link>
        )}
        <h1 className="page_header_title" data-under-back={Boolean(back)}>
          {title}
          {titleAside && <> {titleAside}</>}
        </h1>
        {subtitle && <p className="page_header_subtitle">{subtitle}</p>}
      </div>
      {children && <div className="page_header_actions">{children}</div>}
    </header>
  );
}
