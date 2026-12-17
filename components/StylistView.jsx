"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  Bookmark,
  Check,
  ExternalLink,
  ArrowLeft,
} from "lucide-react";
import { CATALOGUE } from "@/lib/catalogue";
import { DEPARTMENTS, OCCASIONS } from "@/lib/taxonomy";
import { buildSearchSimilarUrl, formatInr } from "@/lib/matching";
import {
  loadCurrentSession,
  loadCurrentStylistAdvice,
  loadSelectedProductIds,
  saveCurrentStylistAdvice,
  saveOutfitToStorage,
} from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";
import EmptyAnalysisState from "@/components/EmptyAnalysisState";

const PRODUCT_MAP = new Map(CATALOGUE.map((item) => [item.id, item]));

export default function StylistView() {
  const hydrated = useIsClient();
  const session = useMemo(
    () => (hydrated ? loadCurrentSession() : null),
    [hydrated]
  );

  const [occasionOverride, setOccasionOverride] = useState(null);
  const [budget, setBudget] = useState("8000");
  const [department, setDepartment] = useState("all");
  const [note, setNote] = useState("");
  const [adviceOverride, setAdviceOverride] = useState(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const occasion = useMemo(() => {
    if (occasionOverride !== null) return occasionOverride;
    const first = session?.analysis?.occasions?.[0];
    return first && OCCASIONS.includes(first) ? first : OCCASIONS[0];
  }, [occasionOverride, session]);

  const advice = useMemo(() => {
    if (adviceOverride !== undefined) return adviceOverride;
    return hydrated ? loadCurrentStylistAdvice() : null;
  }, [hydrated, adviceOverride]);

  const validOccasion = OCCASIONS.includes(occasion) ? occasion : OCCASIONS[0];

  async function handleSubmit(event) {
    event.preventDefault();
    if (!session?.analysis || isLoading) return;

    setError("");
    setSaveMessage("");
    setSaveError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/stylist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysis: session.analysis,
          occasion: validOccasion,
          budget: Number(budget),
          department,
          note,
        }),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        throw new Error("Received an unreadable response from the stylist service.");
      }

      if (!response.ok) {
        throw new Error(data?.error || "Unable to generate styling advice.");
      }

      const payload = {
        ...data,
        occasion: validOccasion,
        budget: Number(budget),
        department,
        note: note.trim(),
      };
      setAdviceOverride(payload);
      saveCurrentStylistAdvice(payload);
    } catch (err) {
      const msg =
        err?.name === "TypeError"
          ? "Network error while contacting the AI stylist. Please try again."
          : err?.message || "Stylist request failed.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSaveWithAdvice() {
    if (!session?.analysis) return;
    setSaveMessage("");
    setSaveError("");

    const selectedProductIds = loadSelectedProductIds();
    const result = saveOutfitToStorage({
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `outfit-${Date.now()}`,
      savedAt: new Date().toISOString(),
      thumbnailDataUrl: session.thumbnailDataUrl || "",
      analysis: session.analysis,
      selectedProductIds,
      stylistAdvice: advice,
    });

    if (!result.ok) {
      setSaveError(result.error);
      return;
    }
    setSaveMessage("Saved outfit & advice.");
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-sm text-[var(--ink-muted)]">Loading stylist…</p>
      </div>
    );
  }

  if (!session?.analysis) {
    return (
      <EmptyAnalysisState
        title="Upload an outfit for styling"
        description="The AI Stylist tailors combinations and color advice around your analyzed outfit. Upload a photo first to begin."
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" /> PERSONAL STYLING BRIEF
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            AI Stylist Studio
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Every suggested piece is drawn from our Demo Catalogue with verified INR pricing.
          </p>
        </div>

        <Link
          href="/results"
          className="editorial-transition inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Results</span>
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 border border-[var(--border)] bg-[var(--surface-elevated)] p-6 lg:col-span-5"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              Your Preferences
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Set your occasion, INR budget, and any fabric or silhouette notes.
            </p>
          </div>

          <div>
            <label
              htmlFor="stylist-occasion"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]"
            >
              Occasion
            </label>
            <select
              id="stylist-occasion"
              value={validOccasion}
              onChange={(e) => setOccasionOverride(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm capitalize text-[var(--ink)]"
            >
              {OCCASIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ.replace("-", " ")}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="stylist-budget"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]"
              >
                Budget (INR)
              </label>
              <input
                id="stylist-budget"
                type="number"
                min="500"
                max="200000"
                step="500"
                required
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
              />
            </div>

            <div>
              <label
                htmlFor="stylist-department"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]"
              >
                Department
              </label>
              <select
                id="stylist-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1.5 w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm capitalize text-[var(--ink)]"
              >
                <option value="all">All</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="stylist-note"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]"
            >
              Optional Note
            </label>
            <textarea
              id="stylist-note"
              rows={3}
              maxLength={240}
              placeholder="e.g., Prefer breathable fabrics, no heels, evening outdoor venue…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="editorial-transition inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Curating styling advice…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Generate Styling Plan</span>
              </>
            )}
          </button>
        </form>

        <section className="space-y-6 lg:col-span-7" aria-label="Stylist recommendations">
          {!advice ? (
            <div className="border border-dashed border-[var(--border)] bg-[var(--surface-elevated)] p-10 text-center">
              <p className="font-serif text-2xl font-semibold text-[var(--ink)]">
                Your styling brief awaits
              </p>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Choose your occasion and INR budget to receive curated combinations from our
                Demo Catalogue, color advice, and budget swaps.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border border-[var(--border)] bg-[var(--surface-elevated)] p-6">
                <div className="max-w-lg">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                    Stylist Note · Color Direction
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
                    {advice.colorAdvice}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSaveWithAdvice}
                  className="editorial-transition inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  {saveMessage ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>{saveMessage}</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Save Outfit &amp; Advice</span>
                    </>
                  )}
                </button>
              </div>

              {saveError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-900"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{saveError}</span>
                </div>
              )}

              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                  Curated Outfit Combinations
                </h2>
                {advice.combinations.map((combo, index) => {
                  const products = combo.itemIds
                    .map((id) => PRODUCT_MAP.get(id))
                    .filter(Boolean);
                  const totalInr = products.reduce((sum, p) => sum + p.priceInr, 0);

                  return (
                    <article
                      key={`${combo.title}-${index}`}
                      className="border border-[var(--border)] bg-[var(--surface-elevated)] p-6"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                          {combo.title}
                        </h3>
                        <span className="text-sm font-semibold tabular-nums text-[var(--ink)]">
                          Total: {formatInr(totalInr)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                        {combo.description}
                      </p>
                      {combo.stylingTip && (
                        <p className="mt-3 bg-[var(--surface-muted)] px-3.5 py-2.5 text-xs text-[var(--ink)]">
                          <strong>Styling Tip:</strong> {combo.stylingTip}
                        </p>
                      )}

                      <ul className="mt-4 divide-y divide-[var(--border)] border border-[var(--border)]">
                        {products.map((item) => (
                          <li
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <span className="mr-2 bg-[var(--ink)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                                Demo Catalogue
                              </span>
                              <span className="font-medium text-[var(--ink)]">
                                {item.name}
                              </span>
                              <span className="ml-2 text-[var(--ink-muted)]">
                                ({item.brand})
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-semibold tabular-nums text-[var(--ink)]">
                                {formatInr(item.priceInr)}
                              </span>
                              <a
                                href={buildSearchSimilarUrl(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[var(--accent)]"
                              >
                                <span>Search similar</span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>

              {advice.budgetAlternatives?.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                    Budget-Friendly Alternatives
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {advice.budgetAlternatives.map((alt, idx) => {
                      const altProduct = PRODUCT_MAP.get(alt.alternativeId);
                      if (!altProduct) return null;
                      const origProduct = alt.originalItemId
                        ? PRODUCT_MAP.get(alt.originalItemId)
                        : null;

                      return (
                        <article
                          key={`${alt.alternativeId}-${idx}`}
                          className="border border-[var(--border)] bg-[var(--surface-elevated)] p-4 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="bg-[var(--ink)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                              Demo Catalogue
                            </span>
                            <span className="font-semibold tabular-nums text-[var(--ink)]">
                              {formatInr(altProduct.priceInr)}
                            </span>
                          </div>
                          <p className="mt-2.5 font-serif text-lg font-semibold text-[var(--ink)]">
                            {altProduct.name}
                          </p>
                          {origProduct && (
                            <p className="mt-0.5 text-[var(--ink-muted)]">
                              Alternative to {origProduct.name} ({formatInr(origProduct.priceInr)})
                            </p>
                          )}
                          <p className="mt-1.5 leading-relaxed text-[var(--ink-muted)]">
                            {alt.reason}
                          </p>
                          <a
                            href={buildSearchSimilarUrl(altProduct)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1 font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
                          >
                            <span>Search similar</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
