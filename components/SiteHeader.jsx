"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Upload,
  Compass,
  Shirt,
  CalendarDays,
  Sparkles,
  Bookmark,
  User,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Upload", icon: Upload },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/wardrobe", label: "Wardrobe", icon: Shirt },
  { href: "/planner", label: "Planner", icon: CalendarDays },
  { href: "/stylist", label: "Stylist", icon: Sparkles },
  { href: "/saved", label: "Lookbook", icon: Bookmark },
  { href: "/profile", label: "Profile", icon: User },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-3.5">
        <Link
          href="/"
          className="flex min-w-0 shrink-0 items-baseline gap-2 text-[var(--ink)] no-underline"
          aria-label="StylePulse home"
        >
          <span className="font-serif text-xl font-semibold tracking-tight sm:text-2xl">
            StylePulse<span className="text-[var(--accent-ink)]">.</span>
          </span>
          <span className="hidden text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-muted)] xl:inline">
            Personal style, reimagined
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="site-nav">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                aria-label={label}
                className="nav-pill editorial-transition"
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden lg:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
