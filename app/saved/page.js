"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Trash2, Bookmark, ArrowRight, AlertTriangle, ExternalLink } from "lucide-react";
import { CATALOGUE } from "@/lib/catalogue";
import { buildSearchSimilarUrl, formatInr } from "@/lib/matching";
import {
  clearSavedOutfits,
  loadSavedOutfits,
  removeSavedOutfit,
} from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";

const PRODUCT_MAP = new Map(CATALOGUE.map((item) => [item.id, item]));

function formatSavedDate(isoString) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function SavedPage() {
  const hydrated = useIsClient();
  const initialData = useMemo(
    () => (hydrated ? loadSavedOutfits() : { outfits: [], hadCorruptData: false }),
    [hydrated]
  );
  const [removedIds, setRemovedIds] = useState([]);
  const [cleared, setCleared] = useState(false);

  const outfits = cleared
    ? []
    : initialData.outfits.filter((item) => !removedIds.includes(item.id));
  const hadCorruptData = initialData.hadCorruptData;

  function handleRemove(id) {
    removeSavedOutfit(id);
    setRemovedIds((prev) => [...prev, id]);
  }

  function handleClearAll() {
    clearSavedOutfits();
    setCleared(true);
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-sm text-[var(--ink-muted)]">Loading saved outfits…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Local Wardrobe Archive
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            Saved Outfits
          </h1>
        </div>

        {outfits.length > 1 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="editorial-transition inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-medium text-[var(--ink-muted)] hover:border-red-300 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {hadCorruptData && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Some corrupted saved-outfit data in browser storage was ignored so your remaining looks stay safe.
          </span>
        </div>
      )}

      {outfits.length === 0 ? (
        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink)]">
            <Bookmark className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-semibold text-[var(--ink)]">
            No saved outfits yet
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Analyze an outfit, select Demo pieces or generate stylist advice, and save your look to revisit it here—even after refreshing.
          </p>
          <Link
            href="/"
            className="editorial-transition mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent)]"
          >
            <span>Upload an Outfit</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {outfits.map((outfit) => {
            const selectedProducts = (outfit.selectedProductIds || [])
              .map((id) => PRODUCT_MAP.get(id))
              .filter(Boolean);

            return (
              <article
                key={outfit.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-4">
                    {outfit.thumbnailDataUrl ? (
                      <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={outfit.thumbnailDataUrl}
                          alt="Saved outfit thumbnail"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[11px] text-[var(--ink-muted)]">
                        No photo
                      </div>
                    )}

                    <div>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Saved {formatSavedDate(outfit.savedAt)}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)]">
                        {outfit.analysis?.aesthetics?.length
                          ? outfit.analysis.aesthetics.slice(0, 2).join(" · ")
                          : "Analyzed Outfit"}
                      </h2>
                      <p className="mt-1 text-xs capitalize text-[var(--ink-muted)]">
                        Items:{" "}
                        {(outfit.analysis?.items || [])
                          .map((i) => `${i.colors?.[0] || ""} ${i.category}`.trim())
                          .join(", ")}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemove(outfit.id)}
                    aria-label="Remove saved outfit"
                    className="editorial-transition inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[var(--border)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:border-red-300 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>

                {selectedProducts.length > 0 && (
                  <div className="mt-4 border-t border-[var(--border)] pt-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                      Selected Demo Pieces ({selectedProducts.length})
                    </p>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {selectedProducts.map((product) => (
                        <li
                          key={product.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="mr-1.5 rounded bg-[var(--ink)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                              Demo
                            </span>
                            <span className="font-medium text-[var(--ink)]">
                              {product.name}
                            </span>
                            <span className="ml-1.5 text-[var(--ink-muted)]">
                              {formatInr(product.priceInr)}
                            </span>
                          </div>
                          <a
                            href={buildSearchSimilarUrl(product)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 underline underline-offset-4 hover:text-[var(--accent)]"
                          >
                            <span>Search similar</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {outfit.stylistAdvice && (
                  <div className="mt-4 rounded-xl bg-[var(--surface-muted)] p-4 text-xs">
                    <p className="font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                      Stylist Advice
                    </p>
                    <p className="mt-1 leading-relaxed text-[var(--ink)]">
                      {outfit.stylistAdvice.colorAdvice}
                    </p>
                    {outfit.stylistAdvice.combinations?.length > 0 && (
                      <p className="mt-2 text-[var(--ink-muted)]">
                        Combinations:{" "}
                        {outfit.stylistAdvice.combinations
                          .map((c) => c.title)
                          .join(" • ")}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
