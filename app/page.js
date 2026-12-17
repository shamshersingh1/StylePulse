import ImageUploader from "@/components/ImageUploader";
import { ArrowDownRight, Sparkles, ScanSearch, Shirt } from "lucide-react";

const STEPS = [
  { number: "01", title: "Read the details", copy: "Identify silhouettes, colors, patterns and the mood behind your look.", icon: ScanSearch },
  { number: "02", title: "Find your next piece", copy: "Explore coordinated wardrobe ideas with clear INR demo pricing.", icon: Shirt },
  { number: "03", title: "Make it yours", copy: "Get occasion-aware styling advice and keep the looks you love.", icon: Sparkles },
];

export default function HomePage() {
  return (
    <div className="home-shell">
      <section className="hero mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-16">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL WARDROBE INTELLIGENCE</div>
          <h1 className="hero-title">Style is personal.<br /><em>Discovery should be, too.</em></h1>
          <p className="hero-description">
            One photo opens up a world of possibilities. Understand what you’re wearing,
            discover pieces that work with it, and find new ways to make every look your own.
          </p>
          <a href="#studio" className="hero-link">Explore your style <ArrowDownRight size={17} aria-hidden="true" /></a>
          <div className="hero-note"><Sparkles size={14} aria-hidden="true" /> Thoughtful styling, powered by AI</div>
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
          <div className="art-caption"><span>01 — PERSONAL STYLE</span><strong>Find your<br />own rhythm.</strong></div>
          <div className="art-stamp">SP<br /><span>AI</span></div>
        </div>
      </section>

      <section id="studio" className="studio-section mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="section-heading">
          <div><p className="eyebrow">THE WARDROBE STUDIO</p><h2>Let’s start with <em>what you love.</em></h2></div>
          <p>Upload a photo of an outfit. We’ll take it from there.</p>
        </div>
        <div className="studio-panel"><ImageUploader /></div>
        <p className="studio-footnote">JPG, PNG or WEBP · Up to 10 MB · Your image is optimized before analysis</p>
      </section>

      <section className="process-section">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="section-heading process-heading">
            <div><p className="eyebrow">A LITTLE MORE YOU</p><h2>From outfit to <em>inspiration.</em></h2></div>
            <p>Less guesswork. More possibilities.</p>
          </div>
          <div className="process-grid">
            {STEPS.map(({ number, title, copy, icon: Icon }) => (
              <article className="process-card" key={number}>
                <div className="process-top"><span>{number}</span><Icon size={19} strokeWidth={1.5} aria-hidden="true" /></div>
                <h3>{title}</h3><p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}