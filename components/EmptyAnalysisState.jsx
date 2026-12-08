import Link from "next/link";
import { Upload, ArrowRight } from "lucide-react";

export default function EmptyAnalysisState({
  title = "No outfit analyzed yet",
  description = "Upload an outfit photo on the home page first so StylePulse can detect your garments, colors, and style.",
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-8 sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink)]">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-[var(--ink)]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
          {description}
        </p>
        <Link
          href="/"
          className="editorial-transition mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent)]"
        >
          <span>Go to Upload</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
