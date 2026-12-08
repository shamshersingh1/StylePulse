import ImageUploader from "@/components/ImageUploader";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <section className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            AI Wardrobe Studio
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight tracking-tight text-[var(--ink)] sm:text-5xl">
            Decode any outfit. Discover what pairs with it.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
            Upload a street-style snap, mirror selfie, or flat-lay. StylePulse
            identifies garments, palette, and aesthetic, matches curated INR
            demo pieces, and builds occasion-ready styling ideas.
          </p>

          <ol className="mt-8 space-y-4 border-t border-[var(--border)] pt-6 text-sm text-[var(--ink-muted)]">
            <li className="flex gap-3">
              <span className="font-serif text-lg font-semibold text-[var(--ink)]">01</span>
              <span>
                <strong className="font-medium text-[var(--ink)]">Upload &amp; Analyze</strong> —
                Structured garment, color, pattern, and style breakdown.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-serif text-lg font-semibold text-[var(--ink)]">02</span>
              <span>
                <strong className="font-medium text-[var(--ink)]">Match Demo Pieces</strong> —
                Filter curated INR wardrobe items by department and budget.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-serif text-lg font-semibold text-[var(--ink)]">03</span>
              <span>
                <strong className="font-medium text-[var(--ink)]">AI Stylist &amp; Save</strong> —
                Get tailored combinations, color advice, and save looks locally.
              </span>
            </li>
          </ol>
        </section>

        <section className="lg:col-span-7" aria-label="Outfit image upload">
          <ImageUploader />
        </section>
      </div>
    </div>
  );
}
