"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Bookmark, Search, Upload } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Upload", icon: Upload },
  { href: "/results", label: "Discover", icon: Search },
  { href: "/stylist", label: "Stylist", icon: Sparkles },
  { href: "/saved", label: "Saved", icon: Bookmark },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex min-w-0 items-baseline gap-2 text-[var(--ink)] no-underline" aria-label="StylePulse home">
          <span className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">StylePulse<span className="text-[var(--accent)]">.</span></span>
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--ink-muted)] md:inline">Personal style, reimagined</span>
        </Link>
        <nav aria-label="Primary navigation" className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link key={href} href={href} aria-current={isActive ? "page" : undefined} aria-label={label}
                className={`editorial-transition inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-medium sm:px-3.5 sm:py-2 sm:text-sm ${isActive ? "bg-[var(--ink)] text-white" : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"}`}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="hidden xs:inline sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}