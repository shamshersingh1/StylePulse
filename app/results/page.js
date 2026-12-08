"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles, Bookmark, Check, AlertCircle, RotateCcw } from "lucide-react";
import { CATALOGUE } from "@/lib/catalogue";
import { DEPARTMENTS } from "@/lib/taxonomy";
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
import ProductCard from "@/components/ProductCard";

const BUDGET_PRESETS = [
  { label: "Any budget", value: "" },
  { label: "Under ₹2,500", value: "2500" },
  { label: "Under ₹4,000", value: "4000" },
  { label: "Under ₹6,000", value: "6000" },
];

export default function ResultsPage() {
  const hydrated = useIsClient();
  const session = useMemo(
    () => (hydrated ? loadCurrentSession() : null),
    [hydrated]
  );
  const [department, setDepartment] = useState("all");
  const [maxBudgetInput, setMaxBudgetInput] = useState("");
  const [selectedIds, setSelectedIds] = useState(() => loadSelectedProductIds());
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const maxBudget = useMemo(() => {
    const parsed = Number(maxBudgetInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [maxBudgetInput]);

  const matches = useMemo(() => {
    if (!session?.analysis) return [];
    return matchProducts(session.analysis, CATALOGUE, { department, maxBudget });
  }, [session, department, maxBudget]);

  function toggleProduct(id) {
    setSaveMessage("");
    setSaveError("");
    setSelectedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveSelectedProductIds(next);
      return next;
    });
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
    setMaxBudgetInput("");
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-sm text-[var(--ink-muted)]">Loading outfit analysis…</p>
      </div>
    );
  }

  if (!session?.analysis) {
    return <EmptyAnalysisState />;
  }

  const { analysis, thumbnailDataUrl } = session;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 sm:p-7">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {thumbnailDataUrl && (
              <div className="h-32 w-28 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbnailDataUrl}
                  alt="Uploaded outfit thumbnail"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                Outfit Breakdown
              </p>
              <h1 className="mt-1 font-serif text-3xl font-semibold text-[var(--ink)]">
                Detected Pieces &amp; Palette
              </h1>

              {analysis.aesthetics?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {analysis.aesthetics.map((aes) => (
                    <span
                      key={aes}
                      className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium capitalize text-[var(--ink)]"
                    >
                      {aes}
                    </span>
                  ))}
                  {analysis.occasions?.map((occ) => (
                    <span
                      key={occ}
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs capitalize text-[var(--ink-muted)]"
                    >
                      {occ}
                    </span>
                  ))}
                </div>
              )}

              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {analysis.items.map((item, idx) => (
                  <li
                    key={`${item.category}-${idx}`}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs"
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
              className="editorial-transition inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent)]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Ask AI Stylist</span>
            </Link>

            <button
              type="button"
              onClick={handleSaveOutfit}
              className="editorial-transition inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--ink)]"
            >
              {saveMessage ? (
                <>
                  <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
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
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-900"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}
      </section>

      <section className="mt-8" aria-label="Matching demo products">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
              Curated Demo Matches
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Showing {matches.length} invented Demo {matches.length === 1 ? "piece" : "pieces"} matched by category, color, and style.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="department-filter"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]"
              >
                Department
              </label>
              <select
                id="department-filter"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm capitalize text-[var(--ink)]"
              >
                <option value="all">All</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="budget-filter"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]"
              >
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
                className="mt-1 w-32 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--ink)]"
              />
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
                className={`editorial-transition rounded-full px-3 py-1 text-xs font-medium ${
                  active
                    ? "bg-[var(--ink)] text-white"
                    : "border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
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
          <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-8 text-center">
            <p className="font-serif text-2xl font-semibold text-[var(--ink)]">
              No matching demo pieces found
            </p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              Try widening your department or INR budget filter to see more curated matches.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="editorial-transition mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm font-medium text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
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
