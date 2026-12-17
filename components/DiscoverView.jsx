"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Bookmark,
  Check,
  Compass,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { CATALOGUE } from "@/lib/catalogue";
import { INSPIRATION_LOOKS } from "@/lib/inspiration";
import { DemoCatalogueProvider } from "@/lib/productProvider";
import { matchProducts, formatInr } from "@/lib/matching";
import { CATEGORIES, COLORS, DEPARTMENTS, STYLES } from "@/lib/taxonomy";
import {
  loadSavedInspirationIds,
  loadSavedProductIds,
  loadUserProfile,
  saveCurrentSession,
  toggleSavedInspirationId,
  toggleSavedProductId,
} from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";
import { COLOR_SWATCH } from "@/lib/colorSwatches";
import LoadingPanel from "@/components/LoadingPanel";
import PageIntro from "@/components/PageIntro";
import ProductCard from "@/components/ProductCard";

const LOOK_CATEGORIES = [...new Set(INSPIRATION_LOOKS.map((look) => look.category))];
const LOOK_OCCASIONS = [...new Set(INSPIRATION_LOOKS.map((look) => look.occasion))];
const LOOK_STYLES = [...new Set(INSPIRATION_LOOKS.map((look) => look.style))];
const LOOK_SEASONS = [...new Set(INSPIRATION_LOOKS.map((look) => look.season))];

const EMPTY_LOOK_FILTERS = {
  query: "",
  category: "all",
  occasion: "all",
  style: "all",
  season: "all",
  budget: "all",
};

const EMPTY_PRODUCT_FILTERS = {
  query: "",
  category: "all",
  department: "all",
  color: "all",
  style: "all",
  maxPrice: "",
  sortBy: "featured",
};

export default function DiscoverView() {
  const router = useRouter();
  const hydrated = useIsClient();
  const detailRef = useRef(null);

  const initial = useMemo(() => {
    if (!hydrated) return null;
    return {
      profile: loadUserProfile(),
      savedLookIds: loadSavedInspirationIds(),
      savedProductIds: loadSavedProductIds(),
    };
  }, [hydrated]);

  const [activeTab, setActiveTab] = useState("looks");
  const [savedLookOverride, setSavedLookOverride] = useState(null);
  const [savedProductOverride, setSavedProductOverride] = useState(null);
  const [selectedLookId, setSelectedLookId] = useState(null);
  const [lookFilters, setLookFilters] = useState(EMPTY_LOOK_FILTERS);
  const [productFilters, setProductFilters] = useState(EMPTY_PRODUCT_FILTERS);
  const [error, setError] = useState("");

  const filteredLooks = useMemo(() => {
    const q = lookFilters.query.trim().toLowerCase();
    return INSPIRATION_LOOKS.filter((look) => {
      if (lookFilters.category !== "all" && look.category !== lookFilters.category) return false;
      if (lookFilters.occasion !== "all" && look.occasion !== lookFilters.occasion) return false;
      if (lookFilters.style !== "all" && look.style !== lookFilters.style) return false;
      if (lookFilters.season !== "all" && look.season !== lookFilters.season) return false;
      if (
        lookFilters.budget !== "all" &&
        look.budgetInr > Number(lookFilters.budget)
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = `${look.title} ${look.summary} ${look.category} ${look.occasion} ${look.style} ${look.items.map((item) => item.label).join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [lookFilters]);

  const filteredProducts = useMemo(() => {
    if (!hydrated) return [];
    const maxPrice = Number(productFilters.maxPrice);
    return DemoCatalogueProvider.search({
      query: productFilters.query,
      category: productFilters.category,
      department: productFilters.department,
      color: productFilters.color,
      style: productFilters.style,
      maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : null,
      sortBy: productFilters.sortBy,
    });
  }, [hydrated, productFilters]);

  if (!hydrated || !initial) {
    return <LoadingPanel label="Loading fashion discover…" rows={4} />;
  }

  const { profile } = initial;
  const savedLookIds = savedLookOverride ?? initial.savedLookIds;
  const savedProductIds = savedProductOverride ?? initial.savedProductIds;
  const selectedLook =
    INSPIRATION_LOOKS.find((look) => look.id === selectedLookId) || null;

  const departmentForProfile = DEPARTMENTS.includes(profile.shoppingCategory)
    ? profile.shoppingCategory
    : "all";

  const selectedLookMatches = selectedLook
    ? matchProducts(selectedLook.analysisSeed, CATALOGUE, {
        department: departmentForProfile,
        maxBudget: selectedLook.budgetInr,
      }).slice(0, 6)
    : [];

  function handleToggleLook(id) {
    setError("");
    const res = toggleSavedInspirationId(id);
    if (!res.ok) {
      setError(res.error || "Unable to save inspiration in this browser.");
      return;
    }
    setSavedLookOverride(res.ids);
  }

  function handleToggleProduct(id) {
    setError("");
    const res = toggleSavedProductId(id);
    if (!res.ok) {
      setError(res.error || "Unable to save piece in this browser.");
      return;
    }
    setSavedProductOverride(res.ids);
  }

  function handleAnalyzeLook(look) {
    setError("");
    const result = saveCurrentSession({
      analysis: look.analysisSeed,
      thumbnailDataUrl: "",
      analyzedAt: new Date().toISOString(),
    });
    if (!result.ok) {
      setError(result.error || "Unable to open this look in the studio.");
      return;
    }
    router.push("/results");
  }

  function openLook(id) {
    setSelectedLookId(id);
    window.setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  const activeLookFilterCount = Object.entries(lookFilters).filter(
    ([key, value]) => (key === "query" ? value.trim() : value !== "all")
  ).length;

  const activeProductFilterCount = Object.entries(productFilters).filter(([key, value]) =>
    key === "sortBy" || key === "query" ? false : String(value).trim() !== "" && value !== "all"
  ).length + (productFilters.query.trim() ? 1 : 0);

  return (
    <div className="page-wrap">
      <PageIntro
        kicker="FASHION DISCOVER"
        title="The editorial"
        emphasis="edit."
        description="Explore curated looks for real occasions, save inspiration to your Lookbook, and browse clearly labelled Demo Catalogue pieces for styling reference. All editorial looks are sample StylePulse content, not live social feeds."
        image="/images/look-corridor.jpg"
        imageAlt="Model in a tailored blush coat and printed scarf walking through a stone arcade"
        imagePosition="50% 28%"
      >
        <Link href="/saved" className="btn btn-secondary btn-sm">
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Saved · {savedLookIds.length + savedProductIds.length}</span>
        </Link>
        <Link href="/planner" className="btn btn-primary btn-sm">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Plan a look</span>
        </Link>
      </PageIntro>

      <div className="tabs mb-6" role="tablist" aria-label="Discover sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "looks"}
          onClick={() => setActiveTab("looks")}
          className="tab"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          Editorial looks
          <span className="tab-count">{INSPIRATION_LOOKS.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "catalogue"}
          onClick={() => setActiveTab("catalogue")}
          className="tab"
        >
          Demo Catalogue
          <span className="tab-count">{CATALOGUE.length}</span>
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-xs text-[var(--error-ink)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {activeTab === "looks" ? (
        <>
          <div className="editorial-card mb-6 p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
              <div className="relative xl:col-span-2">
                <label htmlFor="discover-look-search" className="sr-only">
                  Search looks
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="discover-look-search"
                  type="search"
                  value={lookFilters.query}
                  onChange={(event) =>
                    setLookFilters((prev) => ({ ...prev, query: event.target.value }))
                  }
                  placeholder="Search looks or pieces…"
                  className="input pl-9"
                />
              </div>
              <div>
                <label htmlFor="discover-look-category" className="sr-only">
                  Look category
                </label>
                <select
                  id="discover-look-category"
                  value={lookFilters.category}
                  onChange={(event) =>
                    setLookFilters((prev) => ({ ...prev, category: event.target.value }))
                  }
                  className="select capitalize"
                >
                  <option value="all">All categories</option>
                  {LOOK_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="discover-look-occasion" className="sr-only">
                  Look occasion
                </label>
                <select
                  id="discover-look-occasion"
                  value={lookFilters.occasion}
                  onChange={(event) =>
                    setLookFilters((prev) => ({ ...prev, occasion: event.target.value }))
                  }
                  className="select capitalize"
                >
                  <option value="all">All occasions</option>
                  {LOOK_OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ.replace(/-/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="discover-look-style" className="sr-only">
                  Look style
                </label>
                <select
                  id="discover-look-style"
                  value={lookFilters.style}
                  onChange={(event) =>
                    setLookFilters((prev) => ({ ...prev, style: event.target.value }))
                  }
                  className="select capitalize"
                >
                  <option value="all">All styles</option>
                  {LOOK_STYLES.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="discover-look-budget" className="sr-only">
                  Look budget
                </label>
                <select
                  id="discover-look-budget"
                  value={lookFilters.budget}
                  onChange={(event) =>
                    setLookFilters((prev) => ({ ...prev, budget: event.target.value }))
                  }
                  className="select"
                >
                  <option value="all">Any budget</option>
                  <option value="5000">Under ₹5,000</option>
                  <option value="8000">Under ₹8,000</option>
                </select>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
              <span>
                Showing {filteredLooks.length} of {INSPIRATION_LOOKS.length} editorial looks
              </span>
              {activeLookFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setLookFilters(EMPTY_LOOK_FILTERS)}
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)] underline underline-offset-4"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset filters
                </button>
              ) : null}
            </div>
          </div>

          {selectedLook ? (
            <section
              ref={detailRef}
              className="editorial-card mb-8 overflow-hidden"
              aria-label={`Look detail: ${selectedLook.title}`}
            >
              <div
                className="look-detail-hero relative px-5 py-7 text-white sm:px-8"
                style={{
                  background: `linear-gradient(130deg, ${selectedLook.paletteHex[0]} 0%, ${selectedLook.paletteHex[1] || selectedLook.paletteHex[0]} 56%, ${selectedLook.paletteHex[2] || selectedLook.paletteHex[1] || selectedLook.paletteHex[0]} 100%)`,
                }}
              >
                {selectedLook.image ? (
                  <Image
                    src={selectedLook.image}
                    alt={selectedLook.imageAlt || selectedLook.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 70vw"
                    className="look-detail-hero-image"
                  />
                ) : null}
                <div
                  className="absolute inset-0 z-0 bg-gradient-to-r from-black/85 via-black/60 to-black/25"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">
                      {selectedLook.season} · {selectedLook.category} · {selectedLook.style}
                    </p>
                    <h2 className="mt-2 font-serif text-4xl font-medium leading-none sm:text-5xl">
                      {selectedLook.title}
                    </h2>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90">
                      {selectedLook.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLookId(null)}
                    aria-label="Close look detail"
                    className="rounded-full border border-white/40 bg-black/15 p-2 text-white backdrop-blur hover:bg-black/35"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="chip chip-accent">
                      Look budget {formatInr(selectedLook.budgetInr)}
                    </span>
                    <span className="chip capitalize">{selectedLook.occasion.replace(/-/g, " ")}</span>
                    {selectedLook.colors.map((color) => (
                      <span key={color} className="chip capitalize">
                        <span
                          className="swatch-dot"
                          style={{ backgroundColor: COLOR_SWATCH[color] || "#ccc" }}
                          aria-hidden="true"
                        />
                        {color}
                      </span>
                    ))}
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/55 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                      Styling note
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
                      {selectedLook.stylingTip}
                    </p>
                  </div>

                  <div>
                    <p className="label">Look composition</p>
                    <ul className="space-y-2">
                      {selectedLook.items.map((item) => (
                        <li
                          key={`${item.category}-${item.label}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs"
                        >
                          <span className="font-medium text-[var(--ink)]">{item.label}</span>
                          <span className="flex items-center gap-1.5 capitalize text-[var(--ink-muted)]">
                            {item.colors.map((color) => (
                              <span
                                key={color}
                                className="swatch-dot"
                                style={{ backgroundColor: COLOR_SWATCH[color] || "#ccc" }}
                                title={color}
                                aria-hidden="true"
                              />
                            ))}
                            {item.category}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleAnalyzeLook(selectedLook)}
                      className="btn btn-primary btn-sm"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Analyze this look</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleLook(selectedLook.id)}
                      className="btn btn-secondary btn-sm"
                    >
                      {savedLookIds.includes(selectedLook.id) ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Saved in Lookbook</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Save look</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="label">Demo Catalogue pieces inspired by this look</p>
                  <p className="mb-3 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                    Invented demo pieces with INR pricing — not real retail inventory.
                  </p>
                  {selectedLookMatches.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--border)] p-5 text-xs text-[var(--ink-muted)]">
                      No demo pieces match this look yet. Try browsing the full Demo Catalogue tab.
                    </p>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {selectedLookMatches.map(({ product, reasons }) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          reasons={reasons}
                          selected={savedProductIds.includes(product.id)}
                          onToggleSelect={handleToggleProduct}
                          addLabel="Save piece"
                          selectedLabel="Saved"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          ) : null}

          {filteredLooks.length === 0 ? (
            <div className="editorial-card p-8 text-center sm:p-12">
              <h2 className="font-serif text-3xl font-semibold text-[var(--ink)]">
                No editorial looks match those filters.
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Widen your budget or clear the filters to explore the full edit.
              </p>
              <button
                type="button"
                onClick={() => setLookFilters(EMPTY_LOOK_FILTERS)}
                className="btn btn-secondary mt-5"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredLooks.map((look) => {
                const isSaved = savedLookIds.includes(look.id);
                return (
                  <article key={look.id} className="editorial-card editorial-card-hover look-card flex flex-col">
                    <div className="look-palette" aria-hidden="true">
                      {look.paletteHex.map((hex, index) => (
                        <span key={`${hex}-${index}`} style={{ backgroundColor: hex }} />
                      ))}
                    </div>
                    <div
                      className="look-art"
                      style={{
                        background: `linear-gradient(135deg, ${look.paletteHex[0]} 0%, ${look.paletteHex[1] || look.paletteHex[0]} 58%, ${look.paletteHex[2] || look.paletteHex[1] || look.paletteHex[0]} 100%)`,
                      }}
                    >
                      {look.image ? (
                        <Image
                          src={look.image}
                          alt={look.imageAlt || look.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 30vw"
                          className="look-art-image"
                        />
                      ) : null}
                      <div className="look-art-content">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur">
                            {look.style}
                          </span>
                          {isSaved ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--ink)]">
                              <Check className="h-3 w-3" aria-hidden="true" /> Saved
                            </span>
                          ) : null}
                        </div>
                        <h3 className="look-art-title">{look.title}</h3>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                          {look.summary}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <span className="chip chip-accent">{formatInr(look.budgetInr)}</span>
                          <span className="chip capitalize">{look.occasion.replace(/-/g, " ")}</span>
                          <span className="chip capitalize">{look.season.replace("-", " ")}</span>
                        </div>
                        <p className="mt-3 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                          {look.items.map((item) => item.label).join(" · ")}
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                        <button
                          type="button"
                          onClick={() => openLook(look.id)}
                          className="btn btn-primary btn-sm"
                        >
                          View look
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleLook(look.id)}
                          className="btn btn-secondary btn-sm"
                          aria-pressed={isSaved}
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Save look</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="editorial-card mb-6 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              <div className="relative sm:col-span-2 xl:col-span-1">
                <label htmlFor="discover-product-search" className="sr-only">
                  Search demo pieces
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="discover-product-search"
                  type="search"
                  value={productFilters.query}
                  onChange={(event) =>
                    setProductFilters((prev) => ({ ...prev, query: event.target.value }))
                  }
                  placeholder="Search pieces…"
                  className="input pl-9"
                />
              </div>
              <div>
                <select
                  aria-label="Filter demo pieces by category"
                  value={productFilters.category}
                  onChange={(event) =>
                    setProductFilters((prev) => ({ ...prev, category: event.target.value }))
                  }
                  className="select capitalize"
                >
                  <option value="all">All categories</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <select
                  aria-label="Filter demo pieces by department"
                  value={productFilters.department}
                  onChange={(event) =>
                    setProductFilters((prev) => ({ ...prev, department: event.target.value }))
                  }
                  className="select capitalize"
                >
                  <option value="all">All departments</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <select
                  aria-label="Filter demo pieces by colour"
                  value={productFilters.color}
                  onChange={(event) =>
                    setProductFilters((prev) => ({ ...prev, color: event.target.value }))
                  }
                  className="select capitalize"
                >
                  <option value="all">All colours</option>
                  {COLORS.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <select
                  aria-label="Filter demo pieces by style"
                  value={productFilters.style}
                  onChange={(event) =>
                    setProductFilters((prev) => ({ ...prev, style: event.target.value }))
                  }
                  className="select capitalize"
                >
                  <option value="all">All styles</option>
                  {STYLES.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <input
                  type="number"
                  min="0"
                  step="500"
                  aria-label="Maximum price in INR"
                  placeholder="Max ₹"
                  value={productFilters.maxPrice}
                  onChange={(event) =>
                    setProductFilters((prev) => ({ ...prev, maxPrice: event.target.value }))
                  }
                  className="input"
                />
              </div>
              <div>
                <select
                  aria-label="Sort demo pieces"
                  value={productFilters.sortBy}
                  onChange={(event) =>
                    setProductFilters((prev) => ({ ...prev, sortBy: event.target.value }))
                  }
                  className="select"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
              <span>
                Showing {filteredProducts.length} of {CATALOGUE.length} Demo Catalogue pieces
                {savedProductIds.length > 0 ? ` · ${savedProductIds.length} saved` : ""}
              </span>
              {activeProductFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setProductFilters(EMPTY_PRODUCT_FILTERS)}
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)] underline underline-offset-4"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset filters
                </button>
              ) : null}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="editorial-card p-8 text-center sm:p-12">
              <h2 className="font-serif text-3xl font-semibold text-[var(--ink)]">
                No demo pieces match those filters.
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Try clearing the search or widening category, colour and budget filters.
              </p>
              <button
                type="button"
                onClick={() => setProductFilters(EMPTY_PRODUCT_FILTERS)}
                className="btn btn-secondary mt-5"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  selected={savedProductIds.includes(product.id)}
                  onToggleSelect={handleToggleProduct}
                  addLabel="Save piece"
                  selectedLabel="Saved"
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
