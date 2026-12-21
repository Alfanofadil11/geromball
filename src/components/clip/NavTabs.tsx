"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Text tabs for the Geromball Rewards header; the current page carries a lime underline. */
export default function NavTabs({ items, className = "" }: { className?: string; items: { href: string; label: string; exact?: boolean; external?: boolean; also?: string }[] }) {
  const path = usePathname();
  return (
    <nav className={`clip-tabs flex gap-5 overflow-x-auto text-sm ${className}`}>
      {items.map((t) => {
        const on =
          !t.external &&
          ((t.exact ? path === t.href : path === t.href || path.startsWith(`${t.href}/`)) || (!!t.also && path.startsWith(t.also)));
        return (
          <Link
            key={t.href}
            href={t.href}
            target={t.external ? "_blank" : undefined}
            aria-current={on ? "page" : undefined}
            className={`clip-tab whitespace-nowrap py-2 transition-colors ${on ? "text-ink" : "text-ink-soft hover:text-ink"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
