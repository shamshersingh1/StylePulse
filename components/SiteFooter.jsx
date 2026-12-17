import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/", label: "Upload" },
  { href: "/results", label: "Discover" },
  { href: "/stylist", label: "AI Stylist" },
  { href: "/saved", label: "Saved Looks" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-muted)]/70 py-10">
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
              AI-powered wardrobe analysis, curated Demo catalogue discovery in
              INR, and occasion-aware personal styling.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2">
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

        <div className="mt-6 flex flex-col items-start justify-between gap-2 text-[11px] text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <p>
            All catalogue items are invented Demo pieces priced in INR — not real
            purchasable retail listings.
          </p>
          <p>Photos are analyzed via Google Gemini and never stored on our servers.</p>
        </div>
      </div>
    </footer>
  );
}
