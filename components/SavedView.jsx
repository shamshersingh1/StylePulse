"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CalendarDays,
  Check,
  ExternalLink,
  FolderPlus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { CATALOGUE } from "@/lib/catalogue";
import { INSPIRATION_LOOKS } from "@/lib/inspiration";
import { buildSearchSimilarUrl, formatInr } from "@/lib/matching";
import {
  addLookToCollection,
  clearSavedOutfits,
  createCollection,
  deleteCollection,
  loadCollections,
  loadSavedInspirationIds,
  loadSavedOutfits,
  loadSavedPlans,
  loadSavedProductIds,
  removeLookFromCollection,
  removePlannerPlan,
  removeSavedOutfit,
  saveCurrentSession,
  toggleSavedInspirationId,
  toggleSavedProductId,
} from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";
import LoadingPanel from "@/components/LoadingPanel";
import PageIntro from "@/components/PageIntro";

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

const TABS = [
  { id: "looks", label: "Looks" },
  { id: "plans", label: "Saved plans" },
  { id: "collections", label: "Collections" },
  { id: "inspiration", label: "Inspiration" },
  { id: "products", label: "Demo pieces" },
];

export default function SavedView() {
  const hydrated = useIsClient();
  const router = useRouter();

  const initialData = useMemo(() => {
    if (!hydrated) return null;
    return {
      outfitsData: loadSavedOutfits(),
      collections: loadCollections(),
      plans: loadSavedPlans(),
      inspirationIds: loadSavedInspirationIds(),
      productIds: loadSavedProductIds(),
    };
  }, [hydrated]);

  const [activeTab, setActiveTab] = useState("looks");
  const [outfitsOverride, setOutfitsOverride] = useState(null);
  const [collectionsOverride, setCollectionsOverride] = useState(null);
  const [plansOverride, setPlansOverride] = useState(null);
  const [inspirationOverride, setInspirationOverride] = useState(null);
  const [productsOverride, setProductsOverride] = useState(null);
  const [lookQuery, setLookQuery] = useState("");
  const [collectionName, setCollectionName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const filteredOutfits = useMemo(() => {
    const outfits = outfitsOverride ?? initialData?.outfitsData.outfits ?? [];
    const q = lookQuery.trim().toLowerCase();
    if (!q) return outfits;
    return outfits.filter((outfit) => {
      const haystack = [
        outfit.analysis?.aesthetics?.join(" "),
        outfit.analysis?.occasions?.join(" "),
        outfit.analysis?.items?.map((item) => `${item.category} ${item.colors?.join(" ")}`).join(" "),
        outfit.stylistAdvice?.colorAdvice,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [outfitsOverride, initialData, lookQuery]);

  if (!hydrated || !initialData) {
    return <LoadingPanel label="Loading your personal Lookbook…" rows={4} />;
  }

  const outfits = outfitsOverride ?? initialData.outfitsData.outfits;
  const hadCorruptData = initialData.outfitsData.hadCorruptData;
  const collections = collectionsOverride ?? initialData.collections;
  const plans = plansOverride ?? initialData.plans;
  const inspirationIds = inspirationOverride ?? initialData.inspirationIds;
  const productIds = productsOverride ?? initialData.productIds;

  const savedLooks = inspirationIds
    .map((id) => INSPIRATION_LOOKS.find((look) => look.id === id))
    .filter(Boolean);
  const savedProducts = productIds
    .map((id) => PRODUCT_MAP.get(id))
    .filter(Boolean);

  const tabCounts = {
    looks: outfits.length,
    plans: plans.length,
    collections: collections.length,
    inspiration: savedLooks.length,
    products: savedProducts.length,
  };

  function handleRemove(id) {
    setError("");
    removeSavedOutfit(id);
    setOutfitsOverride((previous) => {
      const current = previous ?? outfits;
      return current.filter((item) => item.id !== id);
    });
    const affected = collections.filter((collection) =>
      collection.outfitIds.includes(id)
    );
    for (const collection of affected) {
      removeLookFromCollection(collection.id, id);
    }
    if (affected.length > 0) setCollectionsOverride(loadCollections());
  }

  function handleClearAll() {
    setError("");
    clearSavedOutfits();
    setOutfitsOverride([]);
  }

  function handleCreateCollection(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    const result = createCollection(collectionName);
    if (!result.ok) {
      setError(result.error || "Unable to create collection.");
      return;
    }
    setCollectionsOverride(result.collections);
    setCollectionName("");
    setNotice(`Collection “${result.collection.name}” created.`);
  }

  function handleDeleteCollection(id) {
    setError("");
    setNotice("");
    const result = deleteCollection(id);
    if (!result.ok) {
      setError(result.error || "Unable to delete collection.");
      return;
    }
    setCollectionsOverride(result.collections);
    setNotice("Collection deleted.");
  }

  function handleAddToCollection(collectionId, outfitId) {
    if (!collectionId) return;
    setError("");
    setNotice("");
    const target = collections.find((collection) => collection.id === collectionId);
    const result = addLookToCollection(collectionId, outfitId);
    if (!result.ok) {
      setError(result.error || "Unable to add look to collection.");
      return;
    }
    setCollectionsOverride(result.collections);
    setNotice(target ? `Added look to “${target.name}”.` : "Added look to collection.");
  }

  function handleRemoveFromCollection(collectionId, outfitId) {
    setError("");
    const result = removeLookFromCollection(collectionId, outfitId);
    if (!result.ok) {
      setError(result.error || "Unable to remove look from collection.");
      return;
    }
    setCollectionsOverride(result.collections);
  }

  function handleRemovePlan(id) {
    setError("");
    const result = removePlannerPlan(id);
    if (!result.ok) {
      setError(result.error || "Unable to remove saved plan.");
      return;
    }
    setPlansOverride(result.plans);
  }

  function handleToggleInspiration(id) {
    setError("");
    const result = toggleSavedInspirationId(id);
    if (!result.ok) {
      setError(result.error || "Unable to update saved inspiration.");
      return;
    }
    setInspirationOverride(result.ids);
  }

  function handleRemoveProduct(id) {
    setError("");
    const result = toggleSavedProductId(id);
    if (!result.ok) {
      setError(result.error || "Unable to update saved demo pieces.");
      return;
    }
    setProductsOverride(result.ids);
  }

  function handleTryLook(look) {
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

  return (
    <div className="page-wrap">
      <PageIntro
        kicker="PERSONAL LOOKBOOK ARCHIVE"
        title="Your personal"
        emphasis="Lookbook."
        description="Revisit saved outfit analyses, planned looks, curated collections, inspiration and saved Demo Catalogue pieces — all stored privately in this browser."
        image="/images/look-brunch.jpg"
        imageAlt="Model in a breezy white off-shoulder summer dress descending sunlit steps"
        imagePosition="50% 24%"
      >
        <Link href="/discover" className="btn btn-primary btn-sm">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Explore Discover</span>
        </Link>
        <Link href="/planner" className="btn btn-secondary btn-sm">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Open Planner</span>
        </Link>
      </PageIntro>

      {hadCorruptData && (
        <div role="status" className="alert alert-notice mb-5">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          <span>
            Some corrupted saved-outfit data in browser storage was ignored so your remaining
            looks stay safe.
          </span>
        </div>
      )}

      {error ? (
        <div role="alert" className="alert alert-error mb-5">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {notice ? (
        <div role="status" className="alert alert-success mb-5">
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      ) : null}

      <div className="tabs mb-6" role="tablist" aria-label="Lookbook sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setError("");
              setNotice("");
            }}
            className="tab"
          >
            {tab.label}
            <span className="tab-count">{tabCounts[tab.id]}</span>
          </button>
        ))}
      </div>

      {activeTab === "looks" ? (
        <section role="tabpanel" aria-label="Saved looks">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="relative min-w-0 flex-1 sm:max-w-sm">
              <label htmlFor="lookbook-search" className="sr-only">
                Search saved looks
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                aria-hidden="true"
              />
              <input
                id="lookbook-search"
                type="search"
                value={lookQuery}
                onChange={(event) => setLookQuery(event.target.value)}
                placeholder="Search saved looks…"
                className="input pl-9"
              />
            </div>
            {outfits.length > 1 ? (
              <button
                type="button"
                onClick={handleClearAll}
                className="btn btn-quiet btn-sm hover:text-[var(--error-ink)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear all</span>
              </button>
            ) : null}
          </div>

          {outfits.length === 0 ? (
            <div className="editorial-card empty-state mx-auto max-w-xl">
              <span className="empty-icon">
                <Bookmark className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2>No saved outfits yet</h2>
              <p>
                Analyze an outfit, select Demo Catalogue pieces or generate stylist advice, and
                save your look to revisit it here—even after refreshing.
              </p>
              <div className="empty-actions">
                <Link href="/" className="btn btn-primary">
                  <span>Upload an Outfit</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : filteredOutfits.length === 0 ? (
            <div className="editorial-card empty-state">
              <span className="empty-icon">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2>No looks match your search.</h2>
              <div className="empty-actions">
                <button
                  type="button"
                  onClick={() => setLookQuery("")}
                  className="btn btn-secondary"
                >
                  Clear search
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {filteredOutfits.map((outfit) => {
                const selectedProducts = (outfit.selectedProductIds || [])
                  .map((id) => PRODUCT_MAP.get(id))
                  .filter(Boolean);
                const outfitCollections = collections.filter((collection) =>
                  collection.outfitIds.includes(outfit.id)
                );

                return (
                  <article
                    key={outfit.id}
                    className="editorial-card flex flex-col justify-between p-6"
                  >
                    <div>
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex gap-4">
                          {outfit.thumbnailDataUrl ? (
                            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={outfit.thumbnailDataUrl}
                                alt="Saved outfit thumbnail"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] text-center text-[10px] text-[var(--ink-muted)]">
                              Lookbook
                            </div>
                          )}

                          <div>
                            <p className="meta-label">
                              Saved {formatSavedDate(outfit.savedAt)}
                            </p>
                            <h2 className="mt-1 font-serif text-2xl font-semibold capitalize text-[var(--ink)]">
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
                          className="btn btn-danger btn-sm shrink-0 self-start"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                        {outfitCollections.length > 0 ? (
                          <span className="flex flex-wrap items-center gap-1.5">
                            {outfitCollections.map((collection) => (
                              <span key={collection.id} className="chip chip-accent">
                                {collection.name}
                              </span>
                            ))}
                          </span>
                        ) : null}
                        {collections.length > 0 ? (
                          <label className="sr-only" htmlFor={`look-collection-${outfit.id}`}>
                            Add look to collection
                          </label>
                        ) : null}
                        {collections.length > 0 ? (
                          <select
                            id={`look-collection-${outfit.id}`}
                            value=""
                            onChange={(event) => {
                              if (event.target.value) {
                                handleAddToCollection(event.target.value, outfit.id);
                              }
                            }}
                            className="select select-sm max-w-[13rem]"
                          >
                            <option value="">Add to collection…</option>
                            {collections.map((collection) => (
                              <option key={collection.id} value={collection.id}>
                                {collection.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveTab("collections")}
                            className="btn btn-quiet btn-sm"
                          >
                            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>New collection</span>
                          </button>
                        )}
                      </div>

                      {selectedProducts.length > 0 && (
                        <div className="mt-5 border-t border-[var(--border)] pt-4">
                          <p className="meta-label">
                            Selected Demo Pieces ({selectedProducts.length})
                          </p>
                          <ul className="mt-2.5 space-y-2">
                            {selectedProducts.map((product) => (
                              <li
                                key={product.id}
                                className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <span className="badge badge-demo mr-1.5">
                                    Demo Catalogue
                                  </span>
                                  <span className="font-medium text-[var(--ink)]">
                                    {product.name}
                                  </span>
                                  <span className="ml-1.5 tabular-nums text-[var(--ink-muted)]">
                                    {formatInr(product.priceInr)}
                                  </span>
                                </div>
                                <a
                                  href={buildSearchSimilarUrl(product)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-link inline-flex shrink-0 items-center gap-1 text-xs"
                                >
                                  <span>Search similar</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {outfit.stylistAdvice && (
                      <div className="panel-soft mt-5 p-4 text-xs">
                        <p className="section-label">Stylist advice</p>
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
        </section>
      ) : null}

      {activeTab === "plans" ? (
        <section role="tabpanel" aria-label="Saved outfit plans">
          {plans.length === 0 ? (
            <div className="editorial-card empty-state mx-auto max-w-xl">
              <span className="empty-icon">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2>No saved plans yet</h2>
              <p>
                Plan a look around your wardrobe in the AI Outfit Planner and save it here
                for later.
              </p>
              <div className="empty-actions">
                <Link href="/planner" className="btn btn-primary">
                  Open AI Planner
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {plans.map((entry) => {
                const plan = entry.plan;
                const slots = Object.values(plan.slots || {}).filter(Boolean);
                return (
                  <article key={entry.id} className="editorial-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="meta-label">
                          Saved {formatSavedDate(entry.savedAt)}
                        </p>
                        <h2 className="mt-1 font-serif text-2xl font-semibold capitalize text-[var(--ink)]">
                          {String(plan.occasion || "everyday").replace(/-/g, " ")} ·{" "}
                          {plan.weather || "any weather"}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePlan(entry.id)}
                        className="btn btn-danger btn-sm"
                        aria-label={`Remove saved plan ${entry.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {plan.explanation}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="chip chip-accent">
                        {plan.ownedCount || 0} owned
                      </span>
                      <span className="chip">{plan.suggestedCount || 0} demo suggestions</span>
                    </div>
                    <ul className="mt-3 space-y-2">
                      {slots.map((item) => (
                        <li
                          key={`${item.source}-${item.id}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                        >
                          <div>
                            <span
                              className={`badge mr-1.5 ${
                                item.source === "wardrobe" ? "badge-owned" : "badge-demo"
                              }`}
                            >
                              {item.source === "wardrobe" ? "From your wardrobe" : "Demo Catalogue"}
                            </span>
                            <span className="font-medium text-[var(--ink)]">{item.name}</span>
                          </div>
                          {item.source !== "wardrobe" && item.priceInr ? (
                            <span className="tabular-nums text-[var(--ink-muted)]">
                              {formatInr(item.priceInr)}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                    <Link href="/planner" className="btn btn-secondary btn-sm mt-4">
                      Plan another look
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "collections" ? (
        <section role="tabpanel" aria-label="Collections">
          <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
            <form onSubmit={handleCreateCollection} className="editorial-card p-5">
              <p className="section-label">Organise your looks</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)]">
                Create a collection
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                Group saved looks into capsules, occasions or moods.
              </p>
              <div className="mt-4">
                <label htmlFor="collection-name" className="label">
                  Collection name
                </label>
                <input
                  id="collection-name"
                  type="text"
                  maxLength={60}
                  value={collectionName}
                  onChange={(event) => setCollectionName(event.target.value)}
                  placeholder="e.g., Workweek capsule"
                  className="input"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm mt-4 w-full">
                <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create collection</span>
              </button>
            </form>

            <div>
              {collections.length === 0 ? (
                <div className="editorial-card empty-state">
                  <span className="empty-icon">
                    <FolderPlus className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2>No collections yet</h2>
                  <p>
                    Create your first collection, then add saved looks from the Looks tab.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {collections.map((collection) => {
                    const collectionOutfits = collection.outfitIds
                      .map((id) => outfits.find((outfit) => outfit.id === id))
                      .filter(Boolean);
                    return (
                      <article key={collection.id} className="editorial-card p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                              {collection.name}
                            </h2>
                            <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                              {collectionOutfits.length} saved{" "}
                              {collectionOutfits.length === 1 ? "look" : "looks"} · Created{" "}
                              {formatSavedDate(collection.createdAt)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteCollection(collection.id)}
                            className="btn btn-danger btn-sm shrink-0"
                            aria-label={`Delete collection ${collection.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                        {collectionOutfits.length === 0 ? (
                          <p className="panel-soft mt-4 p-4 text-xs leading-relaxed text-[var(--ink-muted)]">
                            No looks in this collection yet. Add looks from the Looks tab using
                            the “Add to collection” menu.
                          </p>
                        ) : (
                          <ul className="mt-4 space-y-2">
                            {collectionOutfits.map((outfit) => {
                              const title = outfit.analysis?.aesthetics?.length
                                ? outfit.analysis.aesthetics.slice(0, 2).join(" · ")
                                : "Analyzed outfit";
                              return (
                                <li
                                  key={outfit.id}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                                >
                                  <span className="font-medium capitalize text-[var(--ink)]">
                                    {title}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveFromCollection(collection.id, outfit.id)
                                    }
                                    className="text-link text-[11px] font-medium"
                                  >
                                    Remove from collection
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {activeTab === "inspiration" ? (
        <section role="tabpanel" aria-label="Saved inspiration">
          {savedLooks.length === 0 ? (
            <div className="editorial-card empty-state mx-auto max-w-xl">
              <span className="empty-icon">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2>No saved inspiration yet</h2>
              <p>
                Save editorial looks from Fashion Discover to build your personal moodboard.
              </p>
              <div className="empty-actions">
                <Link href="/discover" className="btn btn-primary">
                  Explore Discover
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {savedLooks.map((look) => (
                <article key={look.id} className="editorial-card look-card flex flex-col">
                  <div className="look-palette" aria-hidden="true">
                    {look.paletteHex.map((hex, index) => (
                      <span key={`${hex}-${index}`} style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                  <div className="look-art">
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
                      <span className="image-badge w-fit">{look.style}</span>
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
                        <span className="chip capitalize">
                          {look.occasion.replace(/-/g, " ")}
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
                      <button
                        type="button"
                        onClick={() => handleTryLook(look)}
                        className="btn btn-primary btn-sm"
                      >
                        Try this look
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleInspiration(look.id)}
                        className="btn btn-danger btn-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "products" ? (
        <section role="tabpanel" aria-label="Saved demo pieces">
          {savedProducts.length === 0 ? (
            <div className="editorial-card empty-state mx-auto max-w-xl">
              <span className="empty-icon">
                <Bookmark className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2>No saved demo pieces yet</h2>
              <p>
                Save clearly labelled Demo Catalogue pieces from Discover or your look analyses.
              </p>
              <div className="empty-actions">
                <Link href="/discover" className="btn btn-primary">
                  Browse Demo Catalogue
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {savedProducts.map((product) => (
                <article key={product.id} className="editorial-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge badge-demo">Demo Catalogue</span>
                    <span className="text-sm font-semibold tabular-nums text-[var(--ink)]">
                      {formatInr(product.priceInr)}
                    </span>
                  </div>
                  <p className="meta-label mt-3">
                    {product.brand} · {product.department}
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold leading-snug text-[var(--ink)]">
                    {product.name}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {product.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                    <a
                      href={buildSearchSimilarUrl(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <span>Search similar</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(product.id)}
                      className="btn btn-danger btn-sm"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
