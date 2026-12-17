import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/", label: "Upload" },
  { href: "/discover", label: "Discover" },
  { href: "/wardrobe", label: "Wardrobe" },
  { href: "/planner", label: "AI Planner" },
  { href: "/stylist", label: "AI Stylist" },
  { href: "/saved", label: "Lookbook" },
  { href: "/profile", label: "Profile" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-muted)]/60 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/"
              className="font-serif text-2xl font-semibold tracking-tight text-[var(--ink)] no-underline"
            >
              StylePulse<span className="text-[var(--accent)]">.</span>
            </Link>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--ink-muted)]">
              Personal wardrobe intelligence, editorial discovery, outfit planning,
              and occasion-aware AI styling — all in one considered space.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
            {FOOTER_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="editorial-transition text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 text-[11px] leading-relaxed text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <p>
            All catalogue items are invented Demo pieces priced in INR — not real
            purchasable retail listings.
          </p>
          <p>
            Photos are analyzed via Google Gemini and never stored on our servers.
          </p>
        </div>
      </div>
    </footer>
  );
}
