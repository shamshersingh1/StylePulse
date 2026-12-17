"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CalendarDays,
  Check,
  Compass,
  Download,
  Shirt,
  Sparkles,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import {
  DEFAULT_USER_PROFILE,
  clearAllUserData,
  exportUserData,
  loadCollections,
  loadSavedInspirationIds,
  loadSavedOutfits,
  loadSavedPlans,
  loadSavedProductIds,
  loadUserProfile,
  loadWardrobeItems,
  saveUserProfile,
} from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";
import { formatInr } from "@/lib/matching";
import { COLOR_SWATCH } from "@/lib/colorSwatches";
import {
  COLORS,
  FASHION_GOALS,
  FITS,
  OCCASIONS,
  ONBOARDING_STYLES,
  SHOPPING_PREFERENCES,
} from "@/lib/taxonomy";
import LoadingPanel from "@/components/LoadingPanel";
import PageIntro from "@/components/PageIntro";
import ChoiceChips from "@/components/ChoiceChips";

const QUICK_LINKS = [
  { href: "/wardrobe", label: "Digital Wardrobe", icon: Shirt },
  { href: "/planner", label: "AI Outfit Planner", icon: CalendarDays },
  { href: "/discover", label: "Fashion Discover", icon: Compass },
  { href: "/stylist", label: "AI Stylist", icon: Sparkles },
  { href: "/saved", label: "Lookbook", icon: Bookmark },
  { href: "/", label: "Upload an outfit", icon: Upload },
];

export default function ProfileView() {
  const hydrated = useIsClient();
  const initial = useMemo(() => {
    if (!hydrated) return null;
    const savedOutfits = loadSavedOutfits().outfits;
    return {
      profile: loadUserProfile(),
      wardrobeCount: loadWardrobeItems().length,
      savedOutfits: savedOutfits.length,
      plans: loadSavedPlans().length,
      collections: loadCollections().length,
      inspiration: loadSavedInspirationIds().length,
      products: loadSavedProductIds().length,
    };
  }, [hydrated]);

  const [profileOverride, setProfileOverride] = useState(null);
  const [draft, setDraft] = useState(null);
  const [cleared, setCleared] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  if (!hydrated || !initial) {
    return <LoadingPanel label="Loading your profile…" rows={3} />;
  }

  const profile = profileOverride ?? initial.profile;
  const form = draft ?? profile;

  const stats = cleared
    ? { wardrobeCount: 0, savedOutfits: 0, plans: 0, collections: 0, inspiration: 0, products: 0 }
    : initial;

  function update(patch) {
    setDraft((previous) => ({ ...(previous ?? profile), ...patch }));
  }

  function toggleArray(key, value) {
    const current = Array.isArray(form[key]) ? form[key] : [];
    const next = current.includes(value)
      ? current.filter((entry) => entry !== value)
      : [...current, value];
    update({ [key]: next });
  }

  function handleSave(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    const budget = Number(form.budgetInr);
    if (!Number.isFinite(budget) || budget < 500 || budget > 200000) {
      setError("Please enter an INR budget between 500 and 2,00,000.");
      return;
    }
    const payload = {
      name: typeof form.name === "string" ? form.name.trim().slice(0, 60) : "",
      city: typeof form.city === "string" ? form.city.trim().slice(0, 60) : "",
      styles: form.styles || [],
      favoriteColors: form.favoriteColors || [],
      preferredFits: form.preferredFits || [],
      budgetInr: budget,
      shoppingCategory: form.shoppingCategory || "unisex",
      occasions: form.occasions || [],
      goals: form.goals || [],
    };
    const result = saveUserProfile(payload);
    if (!result.ok) {
      setError(result.error || "Unable to save your profile in this browser.");
      return;
    }
    setProfileOverride(result.profile);
    setDraft(null);
    setNotice("Profile updated.");
  }

  function handleExport() {
    setError("");
    setNotice("");
    try {
      const payload = exportUserData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `stylepulse-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setNotice("Your local StylePulse data export was downloaded.");
    } catch {
      setError("Unable to export your data from this browser.");
    }
  }

  function handleConfirmClear() {
    clearAllUserData();
    setProfileOverride({ ...DEFAULT_USER_PROFILE });
    setDraft(null);
    setCleared(true);
    setConfirmClear(false);
    setError("");
    setNotice("All local StylePulse data cleared from this browser.");
  }

  return (
    <div className="page-wrap">
      <PageIntro
        kicker="PROFILE & PREFERENCES"
        title="Your style"
        emphasis="profile."
        description="Keep your personal style preferences current. Everything in StylePulse is local-first and stored privately in this browser — no account or cloud sync is configured."
        image="/images/look-street.jpg"
        imageAlt="Street-style portrait in an oversized denim jacket"
        imagePosition="50% 30%"
      >
        <Link href="/onboarding" className="btn btn-secondary btn-sm">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{profile.onboardingCompleted ? "Retake onboarding" : "Start onboarding"}</span>
        </Link>
      </PageIntro>

      {!profile.onboardingCompleted ? (
        <div className="personal-bar mb-6">
          <div className="flex items-start gap-3">
            <span className="atelier-icon shrink-0">
              <User className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
                Style profile incomplete
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)]">
                Complete onboarding for personalised recommendations.
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                You can also edit your preferences directly below — the guided onboarding
                simply walks you through the same choices.
              </p>
            </div>
          </div>
          <Link href="/onboarding" className="btn btn-primary btn-sm">
            Start style onboarding <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="personal-bar mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Style profile complete
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {profile.styles?.slice(0, 3).map((style) => (
                <span key={style} className="chip capitalize">
                  {style}
                </span>
              ))}
              <span className="chip chip-accent">Budget {formatInr(profile.budgetInr)}</span>
              {profile.city ? <span className="chip">{profile.city}</span> : null}
            </div>
          </div>
          <Link href="/planner" className="btn btn-secondary btn-sm">
            Plan a look
          </Link>
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="stat-card">
          <p className="stat-value">{stats.wardrobeCount}</p>
          <p className="stat-label">Wardrobe pieces</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{stats.savedOutfits}</p>
          <p className="stat-label">Saved looks</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{stats.plans}</p>
          <p className="stat-label">Saved plans</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{stats.collections}</p>
          <p className="stat-label">Collections</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{stats.inspiration}</p>
          <p className="stat-label">Inspiration</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{stats.products}</p>
          <p className="stat-label">Demo pieces</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(17rem,0.8fr)] lg:items-start">
        <form onSubmit={handleSave} className="editorial-card p-5 sm:p-7">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
            Preferences
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[var(--ink)]">
            Edit your style details
          </h2>

          <div className="mt-5 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="label">
                  Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  maxLength={60}
                  value={form.name || ""}
                  onChange={(event) => update({ name: event.target.value })}
                  placeholder="e.g., Ananya"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="profile-city" className="label">
                  City
                </label>
                <input
                  id="profile-city"
                  type="text"
                  maxLength={60}
                  value={form.city || ""}
                  onChange={(event) => update({ city: event.target.value })}
                  placeholder="e.g., Mumbai"
                  className="input"
                />
              </div>
            </div>

            <div>
              <p className="label">Style identities</p>
              <ChoiceChips
                options={ONBOARDING_STYLES}
                selected={form.styles || []}
                onToggle={(value) => toggleArray("styles", value)}
                ariaLabel="Style identities"
              />
            </div>

            <div>
              <p className="label">Shopping preference</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Shopping preference">
                {SHOPPING_PREFERENCES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={form.shoppingCategory === option}
                    onClick={() => update({ shoppingCategory: option })}
                    className="chip chip-button capitalize"
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="label">Favourite colours</p>
              <ChoiceChips
                options={COLORS}
                selected={form.favoriteColors || []}
                onToggle={(value) => toggleArray("favoriteColors", value)}
                swatches={COLOR_SWATCH}
                ariaLabel="Favourite colours"
              />
            </div>

            <div>
              <p className="label">Preferred fits</p>
              <ChoiceChips
                options={FITS}
                selected={form.preferredFits || []}
                onToggle={(value) => toggleArray("preferredFits", value)}
                ariaLabel="Preferred fits"
              />
            </div>

            <div>
              <p className="label">Occasions you dress for</p>
              <ChoiceChips
                options={OCCASIONS}
                selected={form.occasions || []}
                onToggle={(value) => toggleArray("occasions", value)}
                ariaLabel="Occasions"
              />
            </div>

            <div className="max-w-xs">
              <label htmlFor="profile-budget" className="label">
                Typical outfit budget (INR)
              </label>
              <input
                id="profile-budget"
                type="number"
                min="500"
                max="200000"
                step="500"
                required
                value={form.budgetInr ?? ""}
                onChange={(event) =>
                  update({
                    budgetInr: event.target.value === "" ? "" : Number(event.target.value),
                  })
                }
                className="input"
              />
            </div>

            <div>
              <p className="label">Style goals</p>
              <ChoiceChips
                options={FASHION_GOALS}
                selected={form.goals || []}
                onToggle={(value) => toggleArray("goals", value)}
                ariaLabel="Fashion goals"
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

            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-5">
              <button type="submit" className="btn btn-primary">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Save profile</span>
              </button>
              {draft ? (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(null);
                    setError("");
                  }}
                  className="btn btn-secondary"
                >
                  Discard changes
                </button>
              ) : null}
            </div>
          </div>
        </form>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <section className="editorial-card p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Quick links
            </p>
            <div className="mt-3 grid gap-2">
              {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="editorial-transition flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    {label}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>

          <section className="editorial-card p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Data &amp; privacy
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink)]">
              Your local data
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
              StylePulse runs without accounts or cloud storage. Your profile, wardrobe,
              saved looks, plans and collections live in this browser only.
            </p>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={handleExport}
                className="btn btn-secondary btn-sm w-full"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download my data</span>
              </button>
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClear(true);
                    setError("");
                    setNotice("");
                  }}
                  className="btn btn-danger btn-sm w-full"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear all local data</span>
                </button>
              ) : (
                <div className="rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] p-3.5">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--error-ink)]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      This removes your profile, wardrobe, saved looks, plans, collections and
                      saved pieces from this browser. This cannot be undone.
                    </span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmClear}
                      className="btn btn-danger btn-sm"
                    >
                      Confirm clear everything
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="btn btn-secondary btn-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
