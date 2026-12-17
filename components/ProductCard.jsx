"use client";

import { ExternalLink, Check, Plus } from "lucide-react";
import ProductArtwork from "@/components/ProductArtwork";
import { buildSearchSimilarUrl, formatInr } from "@/lib/matching";

export default function ProductCard({
  product,
  reasons = [],
  selected = false,
  onToggleSelect,
  addLabel = "Save to look",
  selectedLabel = "Selected",
}) {
  const searchUrl = buildSearchSimilarUrl(product);

  return (
    <article className="editorial-card editorial-card-hover editorial-transition flex flex-col justify-between p-4">
      <div>
        <div className="relative">
          <ProductArtwork category={product.category} colors={product.colors} />
          <span className="absolute top-2.5 left-2.5 rounded-full bg-[var(--amber)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--navy)]">
            Demo Catalogue
          </span>
          <span className="absolute top-2.5 right-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)]/95 px-2.5 py-0.5 text-[10px] font-medium capitalize text-[var(--ink-muted)]">
            {product.department}
          </span>
        </div>

        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              {product.brand} · <span className="capitalize">{product.category}</span>
            </p>
            <h3 className="mt-1 font-serif text-xl font-semibold leading-snug text-[var(--ink)]">
              {product.name}
            </h3>
          </div>
          <p className="shrink-0 text-sm font-semibold tabular-nums text-[var(--ink)]">
            {formatInr(product.priceInr)}
          </p>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
          {product.description}
        </p>

        {reasons.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {reasons.slice(0, 3).map((reason) => (
              <span
                key={reason}
                className="bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)]"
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
            className={`editorial-transition inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium ${
              selected
                ? "bg-[var(--coral)] text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--navy)]"
            }`}
          >
            {selected ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{selectedLabel}</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{addLabel}</span>
              </>
            )}
          </button>
        ) : (
          <span className="text-xs capitalize text-[var(--ink-muted)]">
            {product.pattern}
          </span>
        )}

        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent-ink)]"
        >
          <span>Search similar</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
