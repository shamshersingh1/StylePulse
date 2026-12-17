"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  COLORS,
  SEASONS,
  WARDROBE_CATEGORIES,
  WARDROBE_TO_CORE_CATEGORY,
} from "@/lib/taxonomy";
import {
  addWardrobeItem,
  deleteWardrobeItem,
  loadSavedOutfits,
  loadUserProfile,
  loadWardrobeItems,
  updateWardrobeItem,
} from "@/lib/storage";
import { computeStyleDna } from "@/lib/styleDna";
import { prepareImageForUpload } from "@/lib/imageCompression";
import { useIsClient } from "@/lib/useIsClient";
import { createId } from "@/lib/ids";
import { COLOR_SWATCH } from "@/lib/colorSwatches";
import LoadingPanel from "@/components/LoadingPanel";
import PageIntro from "@/components/PageIntro";
import ProductArtwork from "@/components/ProductArtwork";
import StyleDnaPanel from "@/components/StyleDnaPanel";

const EMPTY_FORM = {
  id: null,
  name: "",
  category: "tops",
  color: "black",
  season: "all-season",
  brand: "",
  clothingType: "",
  notes: "",
  imageDataUrl: "",
};

export default function WardrobeView() {
  const hydrated = useIsClient();
  const loadedItems = useMemo(
    () => (hydrated ? loadWardrobeItems() : []),
    [hydrated]
  );
  const [itemsOverride, setItemsOverride] = useState(null);
  const items = itemsOverride ?? loadedItems;

  const [form, setForm] = useState(EMPTY_FORM);
  const [pendingFile, setPendingFile] = useState(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [seasonFilter, setSeasonFilter] = useState("all");

  const fileInputRef = useRef(null);
  const nameInputRef = useRef(null);
  const formRef = useRef(null);

  const filteredItems = useMemo(() => {
    if (!hydrated) return [];
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (seasonFilter !== "all" && item.season !== seasonFilter) return false;
      if (!q) return true;
      const haystack = `${item.name || ""} ${item.brand || ""} ${item.category || ""} ${item.color || ""} ${item.clothingType || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [hydrated, items, query, categoryFilter, seasonFilter]);

  const stats = useMemo(() => {
    const bySeason = items.reduce((acc, item) => {
      const key = item.season || "all-season";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const byCategory = items.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});
    return { total: items.length, bySeason, byCategory };
  }, [items]);

  const styleDna = useMemo(() => {
    if (!hydrated || items.length === 0) return null;
    return computeStyleDna(loadUserProfile(), items, loadSavedOutfits().outfits);
  }, [hydrated, items]);

  if (!hydrated) {
    return <LoadingPanel label="Loading your digital wardrobe…" rows={4} />;
  }

  function updateForm(patch) {
    setForm((previous) => ({ ...previous, ...patch }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setPendingFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleFileSelect(file) {
    if (!file) return;
    setError("");
    setNotice("");
    setIsPreparing(true);
    try {
      const result = await prepareImageForUpload(file);
      setPendingFile(result.file);
      updateForm({ imageDataUrl: result.thumbnailDataUrl });
    } catch (err) {
      setPendingFile(null);
      setError(err?.message || "Could not process the selected image.");
    } finally {
      setIsPreparing(false);
    }
  }

  async function handleDetect() {
    if (!pendingFile || isDetecting) return;
    setError("");
    setNotice("");
    setIsDetecting(true);
    try {
      const formData = new FormData();
      formData.append("image", pendingFile);
      const response = await fetch("/api/wardrobe/detect", {
        method: "POST",
        body: formData,
      });
      let data = null;
      try {
        data = await response.json();
      } catch {
        throw new Error("Received an unreadable response from AI detection.");
      }
      if (!response.ok) {
        throw new Error(data?.error || "Could not detect this garment. Fill details manually.");
      }
      setForm((previous) => ({
        ...previous,
        name: data.name || previous.name,
        category: WARDROBE_CATEGORIES.includes(data.category)
          ? data.category
          : previous.category,
        color: COLORS.includes(data.color) ? data.color : previous.color,
        season: SEASONS.includes(data.season) ? data.season : previous.season,
        clothingType: data.clothingType || previous.clothingType,
      }));
      setNotice("AI identified this piece — review the details and save it to your wardrobe.");
    } catch (err) {
      setError(
        err?.name === "TypeError"
          ? "Network error while contacting AI detection. You can still fill details manually."
          : err?.message || "AI detection failed. Fill details manually."
      );
    } finally {
      setIsDetecting(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const name = form.name.trim();
    if (!name) {
      setError("Give this piece a name before saving.");
      nameInputRef.current?.focus();
      return;
    }

    const existing = form.id ? items.find((item) => item.id === form.id) : null;
    const payload = {
      id: form.id || createId("wd"),
      name: name.slice(0, 80),
      category: WARDROBE_CATEGORIES.includes(form.category) ? form.category : "tops",
      color: COLORS.includes(form.color) ? form.color : "black",
      season: SEASONS.includes(form.season) ? form.season : "all-season",
      brand: form.brand.trim().slice(0, 60),
      clothingType: form.clothingType.trim().slice(0, 60) || form.category,
      notes: form.notes.trim().slice(0, 240),
      imageDataUrl: form.imageDataUrl || "",
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const wasEditing = Boolean(form.id);
    const result = wasEditing
      ? updateWardrobeItem(form.id, payload)
      : addWardrobeItem(payload);

    if (!result.ok) {
      setError(result.error || "Unable to save this piece in this browser.");
      return;
    }

    setItemsOverride(result.items);
    resetForm();
    setNotice(wasEditing ? "Piece updated in your wardrobe." : "Added to your wardrobe.");
  }

  function handleEdit(item) {
    setError("");
    setNotice("");
    setPendingFile(null);
    setForm({
      id: item.id,
      name: item.name || "",
      category: item.category || "tops",
      color: item.color || "black",
      season: item.season || "all-season",
      brand: item.brand || "",
      clothingType: item.clothingType || "",
      notes: item.notes || "",
      imageDataUrl: item.imageDataUrl || "",
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleDelete(id) {
    setError("");
    const result = deleteWardrobeItem(id);
    if (!result.ok) {
      setError(result.error || "Unable to remove this piece.");
      return;
    }
    setItemsOverride(result.items);
    if (form.id === id) resetForm();
    setNotice("Piece removed from your wardrobe.");
  }

  function resetFilters() {
    setQuery("");
    setCategoryFilter("all");
    setSeasonFilter("all");
  }

  return (
    <div className="page-wrap">
      <PageIntro
        kicker="YOUR DIGITAL CLOSET"
        title="Digital"
        emphasis="Wardrobe."
        description="Digitise the pieces you already own. Add photos, tag colours and seasons, or let AI identify each garment — then plan outfits around what is actually in your closet."
        image="/images/closet-rail.jpg"
        imageAlt="Neutral capsule wardrobe hanging on a rail with pampas grass"
        imagePosition="60% 50%"
      >
        <Link href="/planner" className="btn btn-primary btn-sm">
          <span>Plan with my wardrobe</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link href="/onboarding" className="btn btn-secondary btn-sm">
          Style onboarding
        </Link>
      </PageIntro>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="stat-card">
          <p className="stat-value">{stats.total}</p>
          <p className="stat-label">Pieces owned</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{stats.byCategory.tops || 0}</p>
          <p className="stat-label">Tops</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">
            {(stats.byCategory.trousers || 0) +
              (stats.byCategory.jeans || 0) +
              (stats.byCategory.shorts || 0)}
          </p>
          <p className="stat-label">Bottoms</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{stats.byCategory.footwear || 0}</p>
          <p className="stat-label">Footwear</p>
        </div>
      </div>

      {styleDna ? (
        <div className="mb-6">
          <StyleDnaPanel data={styleDna} compact />
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[23rem_minmax(0,1fr)] lg:items-start">
        <section
          ref={formRef}
          className="editorial-card p-5 sm:p-6 lg:sticky lg:top-24"
          aria-label={form.id ? "Edit wardrobe piece" : "Add wardrobe piece"}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
                {form.id ? "Edit piece" : "Add a piece"}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)]">
                {form.id ? "Refine this garment" : "New wardrobe item"}
              </h2>
            </div>
            {form.id ? (
              <button type="button" onClick={resetForm} className="btn btn-quiet btn-sm">
                Cancel
              </button>
            ) : null}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <p className="label">Garment photo (optional)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                aria-label="Choose a garment photo"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
              {form.imageDataUrl ? (
                <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.imageDataUrl}
                    alt="Garment preview"
                    className="h-44 w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove garment photo"
                    onClick={() => {
                      updateForm({ imageDataUrl: "" });
                      setPendingFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="absolute right-2 top-2 rounded-full bg-[var(--ink)]/85 p-1.5 text-white hover:bg-[var(--ink)]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPreparing}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/45 px-4 py-6 text-center editorial-transition hover:border-[var(--ink)]"
                >
                  {isPreparing ? (
                    <Loader2 className="h-5 w-5 animate-spin text-[var(--accent-ink)]" aria-hidden="true" />
                  ) : (
                    <Upload className="h-5 w-5 text-[var(--accent-ink)]" aria-hidden="true" />
                  )}
                  <span className="text-xs font-semibold text-[var(--ink)]">
                    {isPreparing ? "Optimising photo…" : "Upload a garment photo"}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    JPG, PNG or WEBP · up to 10 MB · stored locally
                  </span>
                </button>
              )}
              {form.imageDataUrl ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-muted)] underline underline-offset-4 hover:text-[var(--ink)]"
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Choose a different photo
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleDetect}
              disabled={!pendingFile || isDetecting || isPreparing}
              className="btn btn-dark btn-sm w-full"
            >
              {isDetecting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Identifying garment…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Identify with AI</span>
                </>
              )}
            </button>
            {!pendingFile ? (
              <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
                Upload a fresh photo to enable AI identification, or fill the details manually.
              </p>
            ) : null}

            <div>
              <label htmlFor="wardrobe-name" className="label">
                Piece name
              </label>
              <input
                ref={nameInputRef}
                id="wardrobe-name"
                type="text"
                maxLength={80}
                value={form.name}
                onChange={(event) => updateForm({ name: event.target.value })}
                placeholder="e.g., Ivory linen shirt"
                className="input"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="wardrobe-category" className="label">
                  Category
                </label>
                <select
                  id="wardrobe-category"
                  value={form.category}
                  onChange={(event) => updateForm({ category: event.target.value })}
                  className="select capitalize"
                >
                  {WARDROBE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="wardrobe-season" className="label">
                  Season
                </label>
                <select
                  id="wardrobe-season"
                  value={form.season}
                  onChange={(event) => updateForm({ season: event.target.value })}
                  className="select capitalize"
                >
                  {SEASONS.map((season) => (
                    <option key={season} value={season}>
                      {season.replace("-", " ")}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="wardrobe-color" className="label">
                  Primary colour
                </label>
                <select
                  id="wardrobe-color"
                  value={form.color}
                  onChange={(event) => updateForm({ color: event.target.value })}
                  className="select capitalize"
                  style={{
                    boxShadow: `inset 3px 0 0 ${COLOR_SWATCH[form.color] || "#ccc"}`,
                  }}
                >
                  {COLORS.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="wardrobe-type" className="label">
                  Clothing type
                </label>
                <input
                  id="wardrobe-type"
                  type="text"
                  maxLength={60}
                  value={form.clothingType}
                  onChange={(event) => updateForm({ clothingType: event.target.value })}
                  placeholder="e.g., button-down shirt"
                  className="input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="wardrobe-brand" className="label">
                Brand (optional)
              </label>
              <input
                id="wardrobe-brand"
                type="text"
                maxLength={60}
                value={form.brand}
                onChange={(event) => updateForm({ brand: event.target.value })}
                placeholder="e.g., Kora Loom"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="wardrobe-notes" className="label">
                Notes (optional)
              </label>
              <textarea
                id="wardrobe-notes"
                rows={2}
                maxLength={240}
                value={form.notes}
                onChange={(event) => updateForm({ notes: event.target.value })}
                placeholder="Fit, fabric, styling reminders…"
                className="textarea"
              />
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

            {notice ? (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-[var(--success-border)] bg-[var(--success-bg)] px-3.5 py-2.5 text-xs text-[var(--success-ink)]"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            ) : null}

            <button type="submit" className="btn btn-primary w-full">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{form.id ? "Update piece" : "Save to wardrobe"}</span>
            </button>
          </form>

          <p className="mt-4 text-[11px] leading-relaxed text-[var(--ink-muted)]">
            Wardrobe items and photos stay in this browser’s local storage. Nothing is uploaded
            except when you choose AI identification.
          </p>
        </section>

        <section aria-label="Wardrobe items">
          <div className="editorial-card mb-5 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_10rem]">
              <div className="relative">
                <label htmlFor="wardrobe-search" className="sr-only">
                  Search wardrobe
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="wardrobe-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name, brand or colour…"
                  className="input pl-9"
                />
              </div>
              <div>
                <label htmlFor="wardrobe-filter-category" className="sr-only">
                  Filter by category
                </label>
                <select
                  id="wardrobe-filter-category"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="select capitalize"
                >
                  <option value="all">All categories</option>
                  {WARDROBE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="wardrobe-filter-season" className="sr-only">
                  Filter by season
                </label>
                <select
                  id="wardrobe-filter-season"
                  value={seasonFilter}
                  onChange={(event) => setSeasonFilter(event.target.value)}
                  className="select capitalize"
                >
                  <option value="all">All seasons</option>
                  {SEASONS.map((season) => (
                    <option key={season} value={season}>
                      {season.replace("-", " ")}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="mt-3 text-xs text-[var(--ink-muted)]">
              Showing {filteredItems.length} of {items.length}{" "}
              {items.length === 1 ? "piece" : "pieces"}
            </p>
          </div>

          {items.length === 0 ? (
            <div className="editorial-card p-8 text-center sm:p-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-serif text-3xl font-semibold text-[var(--ink)]">
                Your digital wardrobe is waiting.
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
                Start with a favourite shirt, pair of trousers or pair of shoes. Even a
                handful of pieces lets the AI Outfit Planner build looks around what you own.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  nameInputRef.current?.focus();
                  formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="btn btn-primary mt-6"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add your first piece</span>
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="editorial-card p-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                No pieces match your filters.
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Try a broader search or reset the category and season filters.
              </p>
              <button type="button" onClick={resetFilters} className="btn btn-secondary mt-4">
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => {
                const coreCategory = WARDROBE_TO_CORE_CATEGORY[item.category] || "top";
                return (
                  <article key={item.id} className="editorial-card editorial-card-hover overflow-hidden">
                    {item.imageDataUrl ? (
                      <div className="relative h-48 overflow-hidden bg-[var(--surface-muted)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageDataUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2.5 top-2.5 bg-[var(--ink)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                          My wardrobe
                        </span>
                      </div>
                    ) : (
                      <div className="relative">
                        <ProductArtwork category={coreCategory} colors={[item.color]} />
                        <span className="absolute left-2.5 top-2.5 bg-[var(--ink)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                          My wardrobe
                        </span>
                      </div>
                    )}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--ink-muted)]">
                            {item.brand ? `${item.brand} · ` : ""}
                            {item.category}
                          </p>
                          <h3 className="mt-1 truncate font-serif text-xl font-semibold text-[var(--ink)]">
                            {item.name}
                          </h3>
                        </div>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="chip">
                          <span
                            className="swatch-dot"
                            style={{ backgroundColor: COLOR_SWATCH[item.color] || "#ccc" }}
                            aria-hidden="true"
                          />
                          {item.color}
                        </span>
                        <span className="chip capitalize">{item.season?.replace("-", " ")}</span>
                        {item.clothingType && item.clothingType !== item.category ? (
                          <span className="chip">{item.clothingType}</span>
                        ) : null}
                      </div>
                      {item.notes ? (
                        <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {item.notes}
                        </p>
                      ) : null}
                      <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="btn btn-secondary btn-sm"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="btn btn-danger btn-sm"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
