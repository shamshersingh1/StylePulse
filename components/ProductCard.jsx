"use client";

import { ExternalLink, Check, Plus } from "lucide-react";
import ProductArtwork from "@/components/ProductArtwork";
import { buildSearchSimilarUrl, formatInr } from "@/lib/matching";

export default function ProductCard({
  product,
  reasons = [],
  selected = false,
  onToggleSelect,
}) {
  const searchUrl = buildSearchSimilarUrl(product);

  return (
    <article className="editorial-transition flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 shadow-xs hover:border-[var(--ink-muted)]">
      <div>
        <div className="relative">
          <ProductArtwork category={product.category} colors={product.colors} />
          <span className="absolute top-2.5 left-2.5 rounded-full bg-[var(--ink)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
            Demo
          </span>
          <span className="absolute top-2.5 right-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)]/95 px-2.5 py-0.5 text-[10px] font-medium capitalize text-[var(--ink-muted)]">
            {product.department}
          </span>
        </div>

        <div className="mt-3.5 flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              {product.brand}
            </p>
            <h3 className="mt-0.5 text-base font-semibold leading-snug text-[var(--ink)]">
              {product.name}
            </h3>
          </div>
          <p className="shrink-0 text-base font-semibold text-[var(--ink)]">
            {formatInr(product.priceInr)}
          </p>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
          {product.description}
        </p>

        {reasons.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {reasons.slice(0, 3).map((reason) => (
              <span
                key={reason}
                className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[var(--ink)]"
              >
                {reason}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
        {onToggleSelect ? (
          <button
            type="button"
            onClick={() => onToggleSelect(product.id)}
            aria-pressed={selected}
            className={`editorial-transition inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
              selected
                ? "bg-[var(--accent)] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
            }`}
          >
            {selected ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Selected</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Select</span>
              </>
            )}
          </button>
        ) : (
          <span className="text-xs capitalize text-[var(--ink-muted)]">
            {product.category}
          </span>
        )}

        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
        >
          <span>Search similar</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
