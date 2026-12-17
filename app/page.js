import Link from "next/link";
import Image from "next/image";
import ImageUploader from "@/components/ImageUploader";
import HomePersonalisation from "@/components/HomePersonalisation";
import HomeSampleLooks from "@/components/HomeSampleLooks";
import HomeStyleDna from "@/components/HomeStyleDna";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  CalendarDays,
  Check,
  CloudSun,
  Compass,
  Layers,
  Palette,
  ScanSearch,
  ShieldCheck,
  Shirt,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";

export const metadata = {
  title: "StylePulse — Your Personal AI Fashion Atelier",
  description:
    "Analyse outfits with AI, digitise your wardrobe, plan looks around the clothes you own, explore editorial fashion and receive personalised INR styling.",
};

const CAPABILITIES = [
  {
    href: "/",
    title: "AI outfit analysis",
    copy: "Upload a look and receive a clear breakdown of garments, colours, patterns, silhouettes and mood — with explanations you can actually use.",
    icon: ScanSearch,
    className: "capability-span-6 capability-dark",
    meta: "Explainable, not a black box",
  },
  {
    href: "/onboarding",
    title: "Personalised recommendations",
    copy: "Your style mood, palette, fits, budget and occasions shape every suggestion across the platform.",
    icon: User,
    className: "capability-span-3 capability-ivory",
    meta: "Two-minute onboarding",
  },
  {
    href: "/planner",
    title: "Occasion & weather aware",
    copy: "Plan for a monsoon commute, a boardroom day or a festive evening with context-aware styling tips.",
    icon: CloudSun,
    className: "capability-span-3 capability-plum",
    meta: "Built for real life",
  },
  {
    href: "/planner",
    title: "Wardrobe-first outfit generation",
    copy: "The planner prioritises pieces you own, then clearly labels any Demo Catalogue suggestion used to fill a missing slot.",
    icon: Layers,
    className: "capability-span-3 capability-ivory",
    meta: "Owned pieces first",
  },
  {
    href: "/stylist",
    title: "Colour coordination",
    copy: "Colour direction, pairing logic and budget swaps tailored to your palette and the outfit you analysed.",
    icon: Palette,
    className: "capability-span-3 capability-dark",
    meta: "Personal AI stylist",
  },
  {
    href: "/wardrobe",
    title: "Wardrobe gap analysis",
    copy: "See which core slots are missing and what to add next using Style DNA insights from your real closet.",
    icon: BadgeCheck,
    className: "capability-span-3 capability-ivory",
    meta: "No invented inventory",
  },
  {
    href: "/wardrobe",
    title: "Cost-per-wear tracking",
    copy: "Add a purchase price and wear count to any owned piece to reveal what is genuinely earning its place.",
    icon: Wallet,
    className: "capability-span-3 capability-ivory",
    meta: "Only where data exists",
  },
  {
    href: "/saved",
    title: "Outfit history & collections",
    copy: "Keep analysed looks, saved plans, inspiration and Demo pieces in a private Lookbook you can revisit anytime.",
    icon: Bookmark,
    className: "capability-span-6 capability-plum",
    meta: "Saved locally, no account needed",
  },
  {
    href: "/discover",
    title: "Editorial fashion discovery",
    copy: "Explore curated looks for real occasions, save inspiration and see clearly labelled Demo Catalogue pieces that bring each mood into your wardrobe.",
    icon: Compass,
    className: "capability-span-6 capability-ivory",
    meta: "Curated sample editorial",
  },
];

const WORKFLOW = [
  {
    number: "01",
    title: "Upload or start with a sample",
    copy: "Add an outfit photo for real AI analysis or explore a curated sample look to see how detection works.",
    icon: ScanSearch,
  },
  {
    number: "02",
    title: "Read your outfit breakdown",
    copy: "See detected pieces, palette, patterns and aesthetics — then discover coordinated Demo Catalogue matches in INR.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Digitise your wardrobe",
    copy: "Add owned pieces with photos, seasons and optional AI garment ID. Track gaps and cost-per-wear as your closet grows.",
    icon: Shirt,
  },
  {
    number: "04",
    title: "Plan, refine and save",
    copy: "Generate wardrobe-first looks for any occasion, brief the AI Stylist and keep the best in your Lookbook.",
    icon: CalendarDays,
  },
];

export default function HomePage() {
  return (
    <div className="home-shell">
      {/* Hero */}
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <div className="home-hero-kicker">
              <span className="dot" aria-hidden="true" />
              AI Fashion Intelligence · Made for India
            </div>
            <h1 className="home-hero-title">
              Your closet,
              <br />
              <em>reimagined.</em>
            </h1>
            <p className="home-hero-lede">
              StylePulse reads your outfit, digitises what you already own, and plans
              real looks that fit your body of work — your style, your palette, your
              budget, in INR. Less guessing. More dressing with intention.
            </p>
            <div className="home-hero-actions">
              <a href="#studio" className="btn btn-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Analyse your outfit</span>
              </a>
              <Link href="/onboarding" className="btn btn-secondary">
                <span>Find your style DNA</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="home-hero-proof">
              <span>
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Private by
                default
              </span>
              <span>
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> No account
                needed
              </span>
              <span>
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" /> Clear INR pricing
              </span>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="home-hero-frame" aria-hidden="true" />
            <div className="home-hero-photo">
              <Image
                src="/images/hero-violet.jpg"
                alt="Editorial portrait lit in violet and midnight blue for StylePulse AI fashion"
                fill
                priority
                sizes="(max-width: 860px) 90vw, 25rem"
                className="object-cover"
                style={{ objectPosition: "50% 28%" }}
              />
              <div className="home-hero-photo-label">
                <span>Vol. 01 / The AI Edit</span>
                <strong>
                  Style, decoded
                  <br />
                  in your light.
                </strong>
              </div>
            </div>

            <div className="home-hero-swatch-card">
              <p>Detected palette</p>
              <strong>Midnight Violet</strong>
              <div className="home-hero-swatches" aria-hidden="true">
                <span style={{ background: "#1b2438" }} />
                <span style={{ background: "#5b2c8d" }} />
                <span style={{ background: "#9c7cf0" }} />
                <span style={{ background: "#f0e4d2" }} />
              </div>
            </div>

            <div className="home-hero-analysis-card">
              <div className="analysis-top">
                <span className="analysis-badge">
                  <Sparkles className="h-3 w-3" aria-hidden="true" /> AI outfit read
                </span>
                <span className="rounded-full bg-[#ece3fb] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#512594]">
                  Sample
                </span>
              </div>
              <h3>Editorial midnight</h3>
              <p>Structured layer · deep palette · polished evening mood.</p>
              <div className="home-hero-meter" aria-hidden="true">
                {[
                  ["Tailoring", "82%"],
                  ["Palette", "74%"],
                  ["Contrast", "66%"],
                ].map(([label, width]) => (
                  <div key={label} className="home-hero-meter-row">
                    <span>{label}</span>
                    <div className="home-hero-meter-track">
                      <div className="home-hero-meter-fill" style={{ width }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="home-hero-stamp" aria-hidden="true">
              SP
              <small>AI / 26</small>
            </div>
          </div>
        </div>
      </section>

      {/* Capability ticker */}
      <div className="home-ticker" aria-label="StylePulse capabilities">
        <div className="home-ticker-track">
          <span>Outfit analysis</span>
          <span>Digital wardrobe</span>
          <span>Personalised stylist</span>
          <span>Wardrobe-first planner</span>
          <span>Style DNA</span>
          <span>Editorial discovery</span>
        </div>
      </div>

      {/* Personalisation */}
      <div className="home-section-inner home-personal">
        <HomePersonalisation />
      </div>

      {/* Studio */}
      <section id="studio" className="home-section scroll-mt-24">
        <div className="home-section-inner">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" /> THE WARDROBE STUDIO
              </p>
              <h2>
                Meet your most considered <em>styling studio.</em>
              </h2>
            </div>
            <p>
              Upload a photo for live AI analysis, or test-drive the experience with a
              curated sample look — no account required.
            </p>
          </div>
          <div className="home-studio-grid">
            <div className="home-studio-panel">
              <ImageUploader />
            </div>
            <HomeSampleLooks />
          </div>
          <p className="mt-4 text-center text-[11px] tracking-[0.04em] text-[var(--ink-muted)]">
            JPG, PNG or WEBP · Up to 10 MB · Your image is optimised before analysis and
            never stored on our servers.
          </p>
        </div>
      </section>

      {/* Style DNA */}
      <section className="home-section" style={{ paddingTop: 0 }}>
        <div className="home-section-inner">
          <HomeStyleDna />
        </div>
      </section>

      {/* Wardrobe preview */}
      <section className="home-section home-section-dark">
        <div className="home-section-inner">
          <div className="home-wardrobe-grid">
            <div className="home-wardrobe-media">
              <div className="home-wardrobe-photo">
                <span className="home-wardrobe-badge">
                  <Shirt className="h-3 w-3" aria-hidden="true" /> A closet that thinks
                  ahead
                </span>
                <Image
                  src="/images/closet-rail.jpg"
                  alt="Neutral capsule wardrobe hanging on a rail with pampas grass"
                  fill
                  sizes="(max-width: 860px) 92vw, 42vw"
                  className="object-cover"
                  style={{ objectPosition: "62% 50%" }}
                />
              </div>
              <div className="home-wardrobe-tag">
                <div className="home-wardrobe-tag-photo">
                  <Image
                    src="/images/flatlay-outfit.jpg"
                    alt="Flatlay of a knit, jeans and ankle boots"
                    fill
                    sizes="12rem"
                    className="object-cover"
                  />
                </div>
                <p>Example wardrobe piece</p>
                <strong>Oatmeal Cable Knit</strong>
                <span>All-season · Cost-per-wear ready</span>
              </div>
            </div>

            <div className="home-wardrobe-copy">
              <p className="eyebrow">
                <span className="eyebrow-line" /> DIGITAL WARDROBE
              </p>
              <h2>
                Dress from what you <em>already own.</em>
              </h2>
              <p>
                Turn your closet into a private, visual wardrobe. Add photos, tag
                colours and seasons, and optionally let AI identify each garment from a
                single photo.
              </p>
              <ul className="home-wardrobe-list">
                <li>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Search, filter and edit every piece — from everyday shirts to
                    festive favourites.
                  </span>
                </li>
                <li>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    See category coverage, wardrobe gaps and cost-per-wear when you
                    add price and wear data.
                  </span>
                </li>
                <li>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Every planner suggestion starts with your own closet before
                    clearly labelled Demo pieces.
                  </span>
                </li>
              </ul>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/wardrobe" className="btn btn-primary">
                  <Shirt className="h-4 w-4" aria-hidden="true" />
                  <span>Open Digital Wardrobe</span>
                </Link>
                <Link href="/planner" className="btn btn-secondary">
                  <span>Plan a wardrobe look</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="home-section">
        <div className="home-section-inner">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" /> THE STYLEPULSE ATELIER
              </p>
              <h2>
                Intelligence you can <em>actually use.</em>
              </h2>
            </div>
            <p>
              Seven connected capabilities, one considered point of view — built around
              real outfits and real wardrobes.
            </p>
          </div>
          <div className="capability-grid">
            {CAPABILITIES.map(({ href, title, copy, icon: Icon, className, meta }) => (
              <Link key={title} href={href} className={`capability-card ${className}`}>
                <div>
                  <span className="capability-icon">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
                <span className="capability-meta">
                  {meta}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Discovery mosaic */}
      <section className="home-section" style={{ paddingTop: 0 }}>
        <div className="home-section-inner">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" /> FASHION DISCOVER
              </p>
              <h2>
                The editorial edit, <em>curated for you.</em>
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/discover" className="btn btn-primary btn-sm">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Explore Discover</span>
              </Link>
            </div>
          </div>
          <div className="discover-mosaic">
            <Link
              href="/discover"
              className="mosaic-card mosaic-card-large"
              aria-label="Explore the editorial fashion collection"
            >
              <Image
                src="/images/feature-bluecoat.jpg"
                alt="Editorial street style in a cobalt blue coat in Milan"
                fill
                sizes="(max-width: 860px) 100vw, 55vw"
                className="object-cover"
              />
              <div className="mosaic-caption">
                <span>Cover story · Tailored colour</span>
                <h3>Cobalt in the city</h3>
                <p>
                  Statement outerwear, tonal layering and confident colour blocking —
                  explore curated looks for real occasions.
                </p>
                <span className="mosaic-cta">
                  View the edit <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
            <Link
              href="/discover"
              className="mosaic-card"
              aria-label="Explore the Monsoon Linen and Indigo editorial look"
            >
              <Image
                src="/images/look-monsoon.jpg"
                alt="Pale linen top paired with a cream handbag and sunglasses"
                fill
                sizes="(max-width: 860px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="mosaic-caption">
                <span>Look 01 · Monsoon linen</span>
                <h3>Quiet neutrals, soft structure</h3>
              </div>
            </Link>
            <Link
              href="/discover"
              className="mosaic-card"
              aria-label="Explore the Sunday Brunch editorial look"
            >
              <Image
                src="/images/look-brunch.jpg"
                alt="Model in a breezy white summer dress on sunlit steps"
                fill
                sizes="(max-width: 860px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="mosaic-caption">
                <span>Look 06 · Sunday brunch</span>
                <h3>Airy poplin &amp; sunlight</h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="home-section home-section-dark">
        <div className="home-section-inner">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" /> HOW IT WORKS
              </p>
              <h2>
                From outfit to <em>intention.</em>
              </h2>
            </div>
            <p>
              Four steps, one continuous flow. Everything persists in your browser, so
              you can leave and come back to your wardrobe and looks.
            </p>
          </div>
          <div className="workflow-grid">
            {WORKFLOW.map(({ number, title, copy, icon: Icon }) => (
              <article key={number} className="workflow-step">
                <div className="workflow-step-number">
                  <span>{number}</span>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="home-section" style={{ paddingTop: 0 }}>
        <div className="home-section-inner">
          <div className="final-cta">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" /> YOUR NEXT LOOK STARTS HERE
              </p>
              <h2>
                Dress with <em>intention.</em>
              </h2>
              <p>
                Start with your style profile, upload a look for analysis, or open the
                wardrobe planner and build from the clothes you already love. Nothing
                is posted, sold or synced without you.
              </p>
              <div className="final-cta-actions">
                <Link href="/onboarding" className="btn btn-primary">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Build your style profile</span>
                </Link>
                <a href="#studio" className="btn btn-secondary">
                  <span>Analyse an outfit</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="final-cta-card">
              <p>What you can do today</p>
              <ul>
                <li>
                  <Check className="h-4 w-4" aria-hidden="true" /> Analyse an outfit
                  with AI
                </li>
                <li>
                  <Check className="h-4 w-4" aria-hidden="true" /> Digitise your
                  wardrobe with photos
                </li>
                <li>
                  <Check className="h-4 w-4" aria-hidden="true" /> Generate
                  wardrobe-first plans
                </li>
                <li>
                  <Check className="h-4 w-4" aria-hidden="true" /> Save looks,
                  collections and inspiration
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
