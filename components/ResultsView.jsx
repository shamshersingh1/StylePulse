"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles, Bookmark, Check, AlertCircle, RotateCcw } from "lucide-react";
import { CATALOGUE } from "@/lib/catalogue";
import { CATEGORIES, DEPARTMENTS } from "@/lib/taxonomy";
import { formatInr, matchProducts } from "@/lib/matching";
import {
  loadCurrentSession,
  loadCurrentStylistAdvice,
  loadSelectedProductIds,
  saveOutfitToStorage,
  saveSelectedProductIds,
} from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";
import EmptyAnalysisState from "@/components/EmptyAnalysisState";
import LoadingPanel from "@/components/LoadingPanel";
import ProductCard from "@/components/ProductCard";

const BUDGET_PRESETS = [
  { label: "Any budget", value: "" },
  { label: "Under ₹2,500", value: "2500" },
  { label: "Under ₹4,000", value: "4000" },
  { label: "Under ₹6,000", value: "6000" },
];

export default function ResultsView() {
  const hydrated = useIsClient();
  const session = useMemo(
    () => (hydrated ? loadCurrentSession() : null),
    [hydrated]
  );

  const [department, setDepartment] = useState("all");
  const [category, setCategory] = useState("all");
  const [maxBudgetInput, setMaxBudgetInput] = useState("");
  const [sortBy, setSortBy] = useState("match");
  const [selectedOverride, setSelectedOverride] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const selectedIds = useMemo(() => {
    if (selectedOverride !== null) return selectedOverride;
    return hydrated ? loadSelectedProductIds() : [];
  }, [hydrated, selectedOverride]);

  const maxBudget = useMemo(() => {
    const parsed = Number(maxBudgetInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [maxBudgetInput]);

  const matches = useMemo(() => {
    if (!session?.analysis) return [];
    return matchProducts(session.analysis, CATALOGUE, {
      department,
      category,
      maxBudget,
      sortBy,
    });
  }, [session, department, category, maxBudget, sortBy]);

  function toggleProduct(id) {
    setSaveMessage("");
    setSaveError("");
    const next = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    setSelectedOverride(next);
    saveSelectedProductIds(next);
  }

  function handleSaveOutfit() {
    if (!session?.analysis) return;
    setSaveMessage("");
    setSaveError("");

    const stylistAdvice = loadCurrentStylistAdvice();
    const result = saveOutfitToStorage({
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `outfit-${Date.now()}`,
      savedAt: new Date().toISOString(),
      thumbnailDataUrl: session.thumbnailDataUrl || "",
      analysis: session.analysis,
      selectedProductIds: selectedIds,
      stylistAdvice,
    });

    if (!result.ok) {
      setSaveError(result.error);
      return;
    }
    setSaveMessage("Saved to your outfits.");
  }

  function resetFilters() {
    setDepartment("all");
    setCategory("all");
    setMaxBudgetInput("");
    setSortBy("match");
  }

  if (!hydrated) {
    return <LoadingPanel label="Loading outfit analysis…" rows={3} />;
  }

  if (!session?.analysis) {
    return <EmptyAnalysisState />;
  }

  const { analysis, thumbnailDataUrl } = session;

  return (
    <div className="page-wrap">
      <section className="editorial-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            {thumbnailDataUrl && (
              <div className="h-36 w-28 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-muted)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbnailDataUrl}
                  alt="Uploaded outfit thumbnail"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" /> OUTFIT BREAKDOWN
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
                Detected Pieces &amp; Palette
              </h1>

              {(analysis.aesthetics?.length > 0 || analysis.occasions?.length > 0) && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {analysis.aesthetics?.map((aes) => (
                    <span key={aes} className="chip capitalize">
                      {aes}
                    </span>
                  ))}
                  {analysis.occasions?.map((occ) => (
                    <span key={occ} className="chip chip-accent capitalize">
                      {occ}
                    </span>
                  ))}
                </div>
              )}

              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {analysis.items.map((item, idx) => (
                  <li
                    key={`${item.category}-${idx}`}
                    className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs"
                  >
                    <p className="font-semibold capitalize text-[var(--ink)]">
                      {item.category} · {item.pattern}
                    </p>
                    <p className="mt-0.5 capitalize text-[var(--ink-muted)]">
                      Colors: {item.colors.join(", ")}
                    </p>
                    <p className="capitalize text-[var(--ink-muted)]">
                      Style: {item.styles.join(", ")}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col">
            <Link
              href="/stylist"
              className="btn btn-primary editorial-transition"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Ask AI Stylist</span>
            </Link>

            <Link
              href="/planner"
              className="btn btn-secondary editorial-transition"
            >
              <span>Plan with wardrobe</span>
            </Link>

            <button
              type="button"
              onClick={handleSaveOutfit}
              className="btn btn-secondary editorial-transition"
            >
              {saveMessage ? (
                <>
                  <Check className="h-4 w-4 text-[var(--accent-ink)]" aria-hidden="true" />
                  <span>{saveMessage}</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Save Outfit{selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {saveError && (
          <div role="alert" className="alert alert-error mt-4">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}
      </section>

      <section className="mt-10" aria-label="Matching demo products">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-5 xl:flex-row xl:items-end">
          <div>
            <p className="eyebrow">DEMO WARDROBE DISCOVERY</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
              Curated Demo Matches
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Showing {matches.length} invented Demo{" "}
              {matches.length === 1 ? "piece" : "pieces"} (not real retail listings),
              matched by category, color, and style.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
            <div className="w-full sm:w-32">
              <label htmlFor="department-filter" className="label">
                Department
              </label>
              <select
                id="department-filter"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="select capitalize"
              >
                <option value="all">All</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full sm:w-32">
              <label htmlFor="category-filter" className="label">
                Category
              </label>
              <select
                id="category-filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="select capitalize"
              >
                <option value="all">All</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full sm:w-32">
              <label htmlFor="budget-filter" className="label">
                Max Budget (INR)
              </label>
              <input
                id="budget-filter"
                type="number"
                min="0"
                step="500"
                placeholder="e.g. 4000"
                value={maxBudgetInput}
                onChange={(e) => setMaxBudgetInput(e.target.value)}
                className="input"
              />
            </div>

            <div className="w-full sm:w-32">
              <label htmlFor="sort-filter" className="label">
                Sort by
              </label>
              <select
                id="sort-filter"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="select"
              >
                <option value="match">Best Match</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {BUDGET_PRESETS.map((preset) => {
            const active = maxBudgetInput === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setMaxBudgetInput(preset.value)}
                aria-pressed={active}
                className="chip chip-button"
              >
                {preset.label}
              </button>
            );
          })}
          {maxBudget && (
            <span className="text-xs text-[var(--ink-muted)]">
              Filtering ≤ {formatInr(maxBudget)}
            </span>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="editorial-card empty-state mt-8">
            <span className="empty-icon">
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2>No matching demo pieces found</h2>
            <p>
              Try widening your department, category, or INR budget filter to see more
              curated demo matches.
            </p>
            <div className="empty-actions">
              <button type="button" onClick={resetFilters} className="btn btn-secondary">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map(({ product, reasons }) => (
              <ProductCard
                key={product.id}
                product={product}
                reasons={reasons}
                selected={selectedIds.includes(product.id)}
                onToggleSelect={toggleProduct}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
