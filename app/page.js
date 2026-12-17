import Link from "next/link";
import ImageUploader from "@/components/ImageUploader";
import HomePersonalisation from "@/components/HomePersonalisation";
import {
  ArrowDownRight,
  ArrowRight,
  Sparkles,
  ScanSearch,
  Shirt,
  Compass,
  CalendarDays,
  Bookmark,
  User,
} from "lucide-react";

export const metadata = {
  title: "StylePulse — Personal Wardrobe Intelligence & AI Styling",
  description:
    "Upload an outfit for AI wardrobe analysis, digitise your closet, plan looks with your own pieces, explore editorial inspiration, and receive personalised INR styling.",
};

const STEPS = [
  {
    number: "01",
    title: "Read the details",
    copy: "Identify silhouettes, colours, patterns and the mood behind your look.",
    icon: ScanSearch,
  },
  {
    number: "02",
    title: "Find your next piece",
    copy: "Explore coordinated wardrobe ideas with clear INR demo pricing.",
    icon: Shirt,
  },
  {
    number: "03",
    title: "Make it yours",
    copy: "Get occasion-aware styling advice and keep the looks you love.",
    icon: Sparkles,
  },
];

const ATELIER = [
  {
    href: "/wardrobe",
    title: "Digital Wardrobe",
    copy: "Digitise the pieces you already own, with optional AI garment detection and season tags.",
    icon: Shirt,
  },
  {
    href: "/planner",
    title: "AI Outfit Planner",
    copy: "Plan around your real wardrobe first, then fill only the gaps with clearly marked demo suggestions.",
    icon: CalendarDays,
  },
  {
    href: "/stylist",
    title: "Personal AI Stylist",
    copy: "Brief the stylist by occasion and budget for colour direction, combinations and budget swaps.",
    icon: Sparkles,
  },
  {
    href: "/discover",
    title: "Fashion Discover",
    copy: "Browse curated editorial looks, save inspiration and explore matching demo catalogue pieces.",
    icon: Compass,
  },
  {
    href: "/saved",
    title: "Personal Lookbook",
    copy: "Collect saved looks, planned outfits, inspiration and collections in one private archive.",
    icon: Bookmark,
  },
  {
    href: "/profile",
    title: "Style Profile",
    copy: "Manage your palette, fits, budget, occasions and local data preferences anytime.",
    icon: User,
  },
];

export default function HomePage() {
  return (
    <div className="home-shell">
      <section className="hero mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-16">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" /> YOUR PERSONAL WARDROBE INTELLIGENCE
          </div>
          <h1 className="hero-title">
            Style is personal.
            <br />
            <em>Discovery should be, too.</em>
          </h1>
          <p className="hero-description">
            One photo opens up a world of possibilities. Understand what you’re
            wearing, digitise your wardrobe, plan real outfits around the pieces you
            own, and find new ways to make every look your own.
          </p>
          <a href="#studio" className="hero-link">
            Explore your style <ArrowDownRight size={17} aria-hidden="true" />
          </a>
          <div className="hero-note">
            <Sparkles size={14} aria-hidden="true" /> Thoughtful styling, powered by AI
          </div>
        </div>
        <div className="hero-art" aria-label="StylePulse editorial fashion illustration">
          <div className="hero-art-label">THE STYLE EDIT / 001</div>
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-sun" />
          <div className="art-figure">
            <div className="figure-head" />
            <div className="figure-neck" />
            <div className="figure-body" />
            <div className="figure-arm arm-left" />
            <div className="figure-arm arm-right" />
            <div className="figure-leg leg-left" />
            <div className="figure-leg leg-right" />
          </div>
          <div className="art-caption">
            <span>01 — PERSONAL STYLE</span>
            <strong>
              Find your
              <br />
              own rhythm.
            </strong>
          </div>
          <div className="art-stamp">
            SP
            <br />
            <span>AI</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <HomePersonalisation />
      </div>

      <section id="studio" className="studio-section mx-auto max-w-6xl px-4 sm:px-6">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE WARDROBE STUDIO</p>
            <h2>
              Let’s start with <em>what you love.</em>
            </h2>
          </div>
          <p>Upload a photo of an outfit. We’ll take it from there.</p>
        </div>
        <div className="studio-panel">
          <ImageUploader />
        </div>
        <p className="studio-footnote">
          JPG, PNG or WEBP · Up to 10 MB · Your image is optimized before analysis
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE STYLEPULSE ATELIER</p>
            <h2>
              Everything a <em>personal wardrobe</em> should be.
            </h2>
          </div>
          <p>Six connected spaces, one considered point of view.</p>
        </div>
        <div className="atelier-grid">
          {ATELIER.map(({ href, title, copy, icon: Icon }) => (
            <Link key={href} href={href} className="atelier-card editorial-transition">
              <div>
                <span className="atelier-icon">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-4">{title}</h3>
                <p>{copy}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="process-section">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="section-heading process-heading">
            <div>
              <p className="eyebrow">A LITTLE MORE YOU</p>
              <h2>
                From outfit to <em>inspiration.</em>
              </h2>
            </div>
            <p>Less guesswork. More possibilities.</p>
          </div>
          <div className="process-grid">
            {STEPS.map(({ number, title, copy, icon: Icon }) => (
              <article className="process-card" key={number}>
                <div className="process-top">
                  <span>{number}</span>
                  <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#d7cfc4] bg-[var(--surface-elevated)] p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <p className="eyebrow">AI PERSONAL STYLING</p>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                Tailored combinations for your occasion &amp; budget.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                Once your outfit is analyzed, brief the StylePulse AI Stylist with your
                occasion, INR budget, and fabric or silhouette preferences for curated
                outfit pairings, colour guidance and budget swaps.
              </p>
            </div>
            <Link
              href="/stylist"
              className="btn btn-dark editorial-transition shrink-0"
            >
              <span>Open AI Stylist</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
