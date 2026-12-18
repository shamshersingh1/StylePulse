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
          <span className="badge badge-demo absolute left-2.5 top-2.5">
            Demo Catalogue
          </span>
          <span className="badge badge-neutral absolute right-2.5 top-2.5">
            {product.department}
          </span>
        </div>

        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="meta-label">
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
              <span key={reason} className="tag">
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
            className="chip chip-button"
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
          className="text-link inline-flex items-center gap-1 text-xs font-medium"
        >
          <span>Search similar</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
