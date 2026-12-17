import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

const FOOTER_LINKS = [
  { href: "/", label: "Upload" },
  { href: "/discover", label: "Discover" },
  { href: "/wardrobe", label: "Wardrobe" },
  { href: "/planner", label: "AI Planner" },
  { href: "/stylist", label: "AI Stylist" },
  { href: "/saved", label: "Lookbook" },
  { href: "/profile", label: "Profile" },
  { href: "/onboarding", label: "Style onboarding" },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer py-12">
      <div className="relative z-[1] mx-auto max-w-[78rem] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-9 lg:flex-row lg:items-end">
          <div className="max-w-md">
            <Link
              href="/"
              className="font-serif text-3xl font-semibold tracking-tight text-[var(--white)] no-underline"
            >
              StylePulse<span className="text-[var(--amber)]">.</span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-[var(--stone)]">
              Your personal AI fashion atelier — outfit analysis, a digital wardrobe,
              wardrobe-first planning, editorial discovery and occasion-aware styling in
              one considered space.
            </p>
            <Link
              href="/onboarding"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-[var(--white)] editorial-transition hover:border-[var(--amber)] hover:bg-white/10"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--amber)]" aria-hidden="true" />
              Find your Style DNA
            </Link>
          </div>

          <nav aria-label="Footer navigation" className="flex max-w-xl flex-wrap gap-x-5 gap-y-3">
            {FOOTER_LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className="footer-link">
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-[11px] leading-relaxed text-[var(--stone)] sm:flex-row sm:items-center">
          <p className="max-w-2xl">
            All catalogue items are invented Demo Catalogue pieces priced in INR — not
            real purchasable retail listings. Editorial photography is sourced from
            Unsplash under the Unsplash License.
          </p>
          <p className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span>© 2026 StylePulse</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </p>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[var(--stone)]">
          Photos are sent to Google Gemini for analysis when you request it and are
          never stored on our servers. Profile, wardrobe, looks and preferences stay in
          your browser.
        </p>
      </div>
    </footer>
  );
}
