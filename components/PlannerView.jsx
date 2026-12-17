"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CalendarDays,
  Check,
  ExternalLink,
  Loader2,
  RefreshCw,
  Shirt,
  Sparkles,
} from "lucide-react";
import {
  COLORS,
  OCCASIONS,
  STYLES,
  WEATHER_OPTIONS,
} from "@/lib/taxonomy";
import {
  loadSavedPlans,
  loadUserProfile,
  loadWardrobeItems,
  savePlannerPlan,
} from "@/lib/storage";
import { generateWardrobeOutfit } from "@/lib/planner";
import { buildSearchSimilarUrl, formatInr } from "@/lib/matching";
import { useIsClient } from "@/lib/useIsClient";
import { COLOR_SWATCH } from "@/lib/colorSwatches";
import LoadingPanel from "@/components/LoadingPanel";
import PageIntro from "@/components/PageIntro";
import ProductArtwork from "@/components/ProductArtwork";

const SLOT_LABELS = {
  top: "Top",
  bottom: "Bottom",
  footwear: "Footwear",
  accessory: "Accessory",
};

function normalizeProfileStyle(styles) {
  for (const style of styles || []) {
    const normalized = style.replace(/\s+/g, "-").toLowerCase();
    if (STYLES.includes(normalized)) return normalized;
  }
  return "any";
}

export default function PlannerView() {
  const hydrated = useIsClient();
  const initial = useMemo(() => {
    if (!hydrated) return null;
    return {
      profile: loadUserProfile(),
      wardrobe: loadWardrobeItems(),
      savedPlans: loadSavedPlans(),
    };
  }, [hydrated]);

  const defaults = useMemo(() => {
    if (!initial) return null;
    const { profile } = initial;
    return {
      occasion:
        profile.occasions?.find((occ) => OCCASIONS.includes(occ)) || "everyday",
      weather: WEATHER_OPTIONS[0],
      style: normalizeProfileStyle(profile.styles),
      preferredColor:
        profile.favoriteColors?.find((color) => COLORS.includes(color)) || "any",
      budget: String(profile.budgetInr || 8000),
      mode: "wardrobe-plus-shopping",
    };
  }, [initial]);

  const [formDraft, setFormDraft] = useState(null);
  const [plan, setPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savedIdsOverride, setSavedIdsOverride] = useState(null);

  if (!hydrated || !initial || !defaults) {
    return <LoadingPanel label="Loading your outfit planner…" rows={3} />;
  }

  const { profile, wardrobe } = initial;
  const form = formDraft ?? defaults;
  const savedIds = savedIdsOverride ?? initial.savedPlans.map((entry) => entry.id);
  const styleOptions = ["any", ...STYLES];

  function updateForm(patch) {
    setFormDraft((previous) => ({ ...(previous ?? defaults), ...patch }));
  }

  async function handleGenerate(event, excludeCurrent = false) {
    if (event) event.preventDefault();
    setError("");
    setNotice("");
    const budgetNumber = Number(form.budget);
    if (!Number.isFinite(budgetNumber) || budgetNumber < 500 || budgetNumber > 200000) {
      setError("Please enter an INR budget between 500 and 2,00,000.");
      return;
    }
    setIsGenerating(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 120));
      const excludeIds =
        excludeCurrent && plan
          ? Object.values(plan.slots)
              .filter(Boolean)
              .map((item) => item.id)
          : [];
      const nextPlan = generateWardrobeOutfit({
        wardrobe,
        occasion: form.occasion,
        weather: form.weather,
        style: form.style,
        preferredColor: form.preferredColor,
        budget: budgetNumber,
        mode: form.mode,
        excludeIds,
      });
      setPlan(nextPlan);
    } catch (err) {
      setError(err?.message || "Could not generate an outfit plan. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleSavePlan() {
    if (!plan) return;
    setError("");
    setNotice("");
    const result = savePlannerPlan(plan);
    if (!result.ok) {
      setError(result.error || "Unable to save this plan to your Lookbook.");
      return;
    }
    setSavedIdsOverride(result.plans.map((entry) => entry.id));
    setNotice("Plan saved to your Lookbook.");
  }

  const isSaved = plan ? savedIds.includes(plan.id) : false;

  return (
    <div className="page-wrap">
      <PageIntro
        kicker="WARDROBE-FIRST OUTFIT PLANNING"
        title="AI Outfit"
        emphasis="Planner."
        description="Plan around the clothes you actually own. StylePulse prioritises pieces from your Digital Wardrobe by occasion, weather, colour and season, and only fills gaps with clearly labelled Demo Catalogue suggestions."
        image="/images/flatlay-outfit.jpg"
        imageAlt="Flatlay of a knit, jeans and ankle boots"
        imagePosition="50% 50%"
      >
        <Link href="/saved" className="btn btn-secondary btn-sm">
          Open Lookbook
        </Link>
        <Link href="/wardrobe" className="btn btn-primary btn-sm">
          <Shirt className="h-3.5 w-3.5" aria-hidden="true" />
          <span>My wardrobe ({wardrobe.length})</span>
        </Link>
      </PageIntro>

      {!profile.onboardingCompleted ? (
        <div className="personal-bar mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Personalise your defaults
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              Complete style onboarding to pre-fill your preferred budget, palette and occasions.
            </p>
          </div>
          <Link href="/onboarding" className="btn btn-secondary btn-sm">
            Start style onboarding
          </Link>
        </div>
      ) : (
        <div className="personal-bar mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Personalised defaults active
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="chip chip-accent">Budget {formatInr(profile.budgetInr)}</span>
              {profile.favoriteColors?.slice(0, 3).map((color) => (
                <span key={color} className="chip capitalize">
                  <span
                    className="swatch-dot"
                    style={{ backgroundColor: COLOR_SWATCH[color] || "#ccc" }}
                    aria-hidden="true"
                  />
                  {color}
                </span>
              ))}
              {profile.styles?.slice(0, 2).map((style) => (
                <span key={style} className="chip capitalize">
                  {style}
                </span>
              ))}
            </div>
          </div>
          <Link href="/profile" className="btn btn-quiet btn-sm">
            Edit profile
          </Link>
        </div>
      )}

      {wardrobe.length === 0 ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/55 px-4 py-3 text-xs text-[var(--ink-muted)]">
          <span>
            Your Digital Wardrobe is empty — the planner will use clearly labelled Demo
            Catalogue suggestions until you add pieces.
          </span>
          <Link href="/wardrobe" className="btn btn-secondary btn-sm">
            Add wardrobe pieces
          </Link>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <form onSubmit={(event) => handleGenerate(event, false)} className="editorial-card p-5 sm:p-6 lg:sticky lg:top-24">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
            Your brief
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)]">
            Plan a considered look
          </h2>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="planner-occasion" className="label">
                Occasion
              </label>
              <select
                id="planner-occasion"
                value={form.occasion}
                onChange={(event) => updateForm({ occasion: event.target.value })}
                className="select capitalize"
              >
                {OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ.replace(/-/g, " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="planner-weather" className="label">
                Weather / environment
              </label>
              <select
                id="planner-weather"
                value={form.weather}
                onChange={(event) => updateForm({ weather: event.target.value })}
                className="select capitalize"
              >
                {WEATHER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="planner-style" className="label">
                  Style mood
                </label>
                <select
                  id="planner-style"
                  value={form.style}
                  onChange={(event) => updateForm({ style: event.target.value })}
                  className="select capitalize"
                >
                  {styleOptions.map((style) => (
                    <option key={style} value={style}>
                      {style === "any" ? "Any style" : style.replace(/-/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="planner-color" className="label">
                  Preferred colour
                </label>
                <select
                  id="planner-color"
                  value={form.preferredColor}
                  onChange={(event) => updateForm({ preferredColor: event.target.value })}
                  className="select capitalize"
                >
                  <option value="any">Any colour</option>
                  {COLORS.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="planner-budget" className="label">
                Budget for demo suggestions (INR)
              </label>
              <input
                id="planner-budget"
                type="number"
                min="500"
                max="200000"
                step="500"
                required
                value={form.budget}
                onChange={(event) => updateForm({ budget: event.target.value })}
                className="input"
              />
            </div>

            <div>
              <p className="label">Planning mode</p>
              <div className="grid gap-2" role="group" aria-label="Planning mode">
                <button
                  type="button"
                  aria-pressed={form.mode === "wardrobe-plus-shopping"}
                  onClick={() => updateForm({ mode: "wardrobe-plus-shopping" })}
                  className="chip chip-button chip-mode"
                >
                  Wardrobe + Demo suggestions
                </button>
                <button
                  type="button"
                  aria-pressed={form.mode === "wardrobe-only"}
                  onClick={() => updateForm({ mode: "wardrobe-only" })}
                  className="chip chip-button chip-mode"
                >
                  Wardrobe only
                </button>
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-3.5 py-2.5 text-xs text-[var(--error-ink)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}

            <button type="submit" disabled={isGenerating} className="btn btn-primary w-full">
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Curating your look…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Generate outfit plan</span>
                </>
              )}
            </button>
          </div>
        </form>

        <section className="space-y-5" aria-label="Planned outfit">
          {!plan ? (
            <div className="editorial-card p-8 text-center sm:p-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-serif text-3xl font-semibold text-[var(--ink)]">
                Your next look, planned around your closet.
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)]">
                Choose an occasion, weather and mood, then generate a look. Pieces from your
                wardrobe are always prioritised and clearly separated from demo suggestions.
              </p>
            </div>
          ) : (
            <>
              <div className="editorial-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-xl">
                    <p className="eyebrow">
                      <span className="eyebrow-line" /> YOUR OUTFIT PLAN
                    </p>
                    <h2 className="mt-2 font-serif text-3xl font-semibold capitalize text-[var(--ink)]">
                      {plan.occasion.replace(/-/g, " ")} · {plan.weather}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {plan.explanation}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleGenerate(null, true)}
                      disabled={isGenerating}
                      className="btn btn-secondary btn-sm"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Regenerate</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePlan}
                      disabled={isSaved}
                      className="btn btn-primary btn-sm"
                    >
                      {isSaved ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Saved to Lookbook</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Save plan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="chip chip-dark capitalize">
                    {plan.mode === "wardrobe-only" ? "Wardrobe only" : "Wardrobe + demo"}
                  </span>
                  <span className="chip chip-accent">{plan.ownedCount} owned</span>
                  <span className="chip">{plan.suggestedCount} demo suggestions</span>
                  {plan.style && plan.style !== "any" ? (
                    <span className="chip capitalize">{plan.style.replace(/-/g, " ")}</span>
                  ) : null}
                </div>

                {notice ? (
                  <div
                    role="status"
                    className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--success-border)] bg-[var(--success-bg)] px-3.5 py-2.5 text-xs text-[var(--success-ink)]"
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{notice}</span>
                  </div>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {Object.keys(SLOT_LABELS).map((slot) => {
                  const item = plan.slots[slot];
                  if (!item) {
                    return (
                      <div key={slot} className="slot-missing flex flex-col justify-between gap-4 p-5">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                            {SLOT_LABELS[slot]}
                          </p>
                          <p className="mt-2 font-serif text-xl font-semibold text-[var(--ink)]">
                            Nothing in this slot yet.
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                            {plan.mode === "wardrobe-only"
                              ? "Wardrobe-only mode skips demo suggestions. Add a piece to your closet to complete this slot."
                              : "No matching piece was found within your budget."}
                          </p>
                        </div>
                        <Link href="/wardrobe" className="btn btn-secondary btn-sm self-start">
                          Add to wardrobe
                        </Link>
                      </div>
                    );
                  }

                  const isOwned = item.source === "wardrobe";
                  const coreCategory = item.coreCategory || slot;
                  return (
                    <article key={slot} className="slot-card">
                      {isOwned && item.imageDataUrl ? (
                        <div className="relative h-44 overflow-hidden bg-[var(--surface-muted)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageDataUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute left-2.5 top-2.5 bg-[var(--ink)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                            From your wardrobe
                          </span>
                        </div>
                      ) : (
                        <div className="relative">
                          <ProductArtwork
                            category={coreCategory}
                            colors={item.colors && item.colors.length ? item.colors : ["beige"]}
                          />
                          <span
                            className={`absolute left-2.5 top-2.5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                              isOwned
                                ? "bg-[var(--navy)] text-white"
                                : "bg-[var(--amber)] text-[var(--navy)]"
                            }`}
                          >
                            {isOwned ? "From your wardrobe" : "Demo Catalogue suggestion"}
                          </span>
                        </div>
                      )}
                      <div className="p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--ink-muted)]">
                          {SLOT_LABELS[slot]}
                          {item.brand ? ` · ${item.brand}` : ""}
                        </p>
                        <h3 className="mt-1 font-serif text-xl font-semibold leading-snug text-[var(--ink)]">
                          {item.name}
                        </h3>
                        {isOwned ? (
                          <p className="mt-2 text-xs text-[var(--ink-muted)]">
                            Owned piece — styled from your Digital Wardrobe.
                          </p>
                        ) : (
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold tabular-nums text-[var(--ink)]">
                              {formatInr(item.priceInr)}
                            </span>
                            <span className="text-[11px] text-[var(--ink-muted)]">
                              Not owned · demo piece
                            </span>
                          </div>
                        )}
                        {!isOwned ? (
                          <a
                            href={buildSearchSimilarUrl({
                              name: item.name,
                              colors: item.colors || [],
                              category: coreCategory,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent-ink)]"
                          >
                            <span>Search similar</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="editorial-card p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                    Colour coordination
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
                    {plan.colorCoordination}
                  </p>
                </div>
                <div className="editorial-card p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                    Styling tip
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
                    {plan.stylingTip}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link href="/stylist" className="btn btn-secondary btn-sm">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refine with AI Stylist</span>
                </Link>
                <Link href="/discover" className="btn btn-quiet btn-sm">
                  Explore Discover <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
