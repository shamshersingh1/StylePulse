import Link from "next/link";
import { Upload, ArrowRight, Compass } from "lucide-react";

export default function EmptyAnalysisState({
  title = "No outfit analyzed yet",
  description = "Upload an outfit photo on the home page first so StylePulse can detect your garments, colors, and style.",
}) {
  return (
    <div className="page-wrap">
      <div className="editorial-card mx-auto max-w-xl p-8 text-center sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-[var(--ink)]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link href="/" className="btn btn-primary">
            <span>Go to Upload</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/discover" className="btn btn-secondary">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explore Discover</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
