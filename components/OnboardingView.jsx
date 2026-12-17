"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Check,
  Sparkles,
} from "lucide-react";
import {
  DEFAULT_USER_PROFILE,
  loadUserProfile,
  saveUserProfile,
} from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";
import LoadingPanel from "@/components/LoadingPanel";
import PageIntro from "@/components/PageIntro";
import ChoiceChips from "@/components/ChoiceChips";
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

const STEPS = [
  { id: "basics", label: "About you" },
  { id: "style", label: "Style identity" },
  { id: "palette", label: "Palette & fit" },
  { id: "budget", label: "Budget & occasions" },
  { id: "goals", label: "Style goals" },
];

export default function OnboardingView() {
  const hydrated = useIsClient();
  const savedProfile = useMemo(() => (hydrated ? loadUserProfile() : null), [hydrated]);
  const [draft, setDraft] = useState(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(false);

  if (!hydrated || !savedProfile) {
    return <LoadingPanel label="Loading your style onboarding…" rows={2} />;
  }

  const profile = draft ?? savedProfile;
  const activeStep = STEPS[step];

  function update(patch) {
    setDraft((previous) => ({ ...(previous ?? savedProfile), ...patch }));
  }

  function toggleArray(key, value) {
    const current = Array.isArray(profile[key]) ? profile[key] : [];
    const next = current.includes(value)
      ? current.filter((entry) => entry !== value)
      : [...current, value];
    update({ [key]: next });
  }

  function handleContinue(event) {
    event.preventDefault();
    setError("");

    const budget = Number(profile.budgetInr);
    if (!Number.isFinite(budget) || budget < 500 || budget > 200000) {
      setError("Please enter an INR budget between 500 and 2,00,000.");
      return;
    }

    const payload = {
      name: typeof profile.name === "string" ? profile.name.trim().slice(0, 60) : "",
      city: typeof profile.city === "string" ? profile.city.trim().slice(0, 60) : "",
      styles: profile.styles || [],
      favoriteColors: profile.favoriteColors || [],
      preferredFits: profile.preferredFits || [],
      budgetInr: budget,
      shoppingCategory: profile.shoppingCategory || "unisex",
      occasions: profile.occasions || [],
      goals: profile.goals || [],
      onboardingCompleted: savedProfile.onboardingCompleted,
    };

    if (step < STEPS.length - 1) {
      const res = saveUserProfile(payload);
      if (!res.ok) {
        setError(res.error || "Unable to save your progress in this browser.");
        return;
      }
      update(payload);
      setStep((current) => current + 1);
      return;
    }

    const res = saveUserProfile({ ...payload, onboardingCompleted: true });
    if (!res.ok) {
      setError(res.error || "Unable to save your style profile.");
      return;
    }
    setDraft({ ...payload, onboardingCompleted: true });
    setFinished(true);
  }

  if (finished) {
    const displayProfile = { ...DEFAULT_USER_PROFILE, ...(draft ?? savedProfile) };
    return (
      <div className="page-wrap">
        <div className="editorial-card mx-auto max-w-3xl p-6 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <Check className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="eyebrow mt-5">
            <span className="eyebrow-line" /> STYLE PROFILE READY
          </p>
          <h1 className="page-title mt-2">
            Your style space is <em>open.</em>
          </h1>
          <p className="page-lede">
            StylePulse will use these preferences to personalise your wardrobe,
            planner and stylist recommendations. You can update them anytime in Profile.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {displayProfile.name ? (
              <span className="chip chip-dark">{displayProfile.name}</span>
            ) : null}
            {displayProfile.city ? (
              <span className="chip">{displayProfile.city}</span>
            ) : null}
            <span className="chip chip-accent">
              Budget {formatInr(displayProfile.budgetInr)}
            </span>
            {displayProfile.styles.slice(0, 3).map((style) => (
              <span key={style} className="chip capitalize">
                {style}
              </span>
            ))}
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Link href="/wardrobe" className="btn btn-primary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Build my wardrobe</span>
            </Link>
            <Link href="/planner" className="btn btn-dark">
              Plan a look
            </Link>
            <Link href="/discover" className="btn btn-secondary">
              Explore Discover
            </Link>
            <Link href="/profile" className="btn btn-secondary">
              View my profile
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setFinished(false)}
            className="btn btn-quiet btn-sm mt-4"
          >
            Edit answers
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <PageIntro
        kicker="PERSONAL STYLE STUDIO"
        title="Tell us what feels"
        emphasis="like you."
        description="A few thoughtful choices help StylePulse tailor your wardrobe, outfit planner and AI stylist. Everything stays private in this browser."
        image="/images/look-festive.jpg"
        imageAlt="Model in a flowing deep red polka-dot dress in a sunlit golden field"
        imagePosition="50% 34%"
      >
        <Link href="/" className="btn btn-quiet btn-sm">
          Back to home
        </Link>
      </PageIntro>

      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        <aside className="editorial-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Step {step + 1} of {STEPS.length}
          </p>
          <div className="step-progress mt-3">
            {STEPS.map((item, index) => (
              <span
                key={item.id}
                className={`step-dot ${index <= step ? "step-dot-active" : ""}`}
              />
            ))}
          </div>
          <ol className="mt-5 space-y-3">
            {STEPS.map((item, index) => {
              const isCurrent = index === step;
              const isDone = index < step;
              return (
                <li key={item.id} className="flex items-center gap-2.5 text-xs">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                      isCurrent
                        ? "bg-[var(--ink)] text-white"
                        : isDone
                          ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                          : "bg-[var(--surface-muted)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {isDone ? <Check className="h-3 w-3" aria-hidden="true" /> : index + 1}
                  </span>
                  <span
                    className={
                      isCurrent
                        ? "font-semibold text-[var(--ink)]"
                        : "text-[var(--ink-muted)]"
                    }
                  >
                    {item.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </aside>

        <form onSubmit={handleContinue} className="editorial-card p-5 sm:p-7">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
            {activeStep.label}
          </p>

          {step === 0 ? (
            <div className="mt-3 space-y-5">
              <h2 className="font-serif text-3xl font-semibold leading-tight text-[var(--ink)]">
                A little about you.
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="onboarding-name" className="label">
                    What should we call you?
                  </label>
                  <input
                    id="onboarding-name"
                    type="text"
                    maxLength={60}
                    value={profile.name || ""}
                    onChange={(event) => update({ name: event.target.value })}
                    placeholder="e.g., Ananya"
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="onboarding-city" className="label">
                    Your city (optional)
                  </label>
                  <input
                    id="onboarding-city"
                    type="text"
                    maxLength={60}
                    value={profile.city || ""}
                    onChange={(event) => update({ city: event.target.value })}
                    placeholder="e.g., Mumbai"
                    className="input"
                  />
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                No account needed. Your preferences are saved locally in this browser so they
                survive page refreshes.
              </p>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="mt-3 space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold leading-tight text-[var(--ink)]">
                  What is your style mood?
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Select every style that resonates — you can change this anytime.
                </p>
              </div>
              <div>
                <p className="label">Style identities</p>
                <ChoiceChips
                  options={ONBOARDING_STYLES}
                  selected={profile.styles || []}
                  onToggle={(value) => toggleArray("styles", value)}
                  ariaLabel="Style identities"
                />
              </div>
              <div>
                <p className="label">Where do you usually shop?</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Shopping preference">
                  {SHOPPING_PREFERENCES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={profile.shoppingCategory === option}
                      onClick={() => update({ shoppingCategory: option })}
                      className="chip chip-button capitalize"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="mt-3 space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold leading-tight text-[var(--ink)]">
                  Palette &amp; silhouette.
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Colours and fits you reach for most often.
                </p>
              </div>
              <div>
                <p className="label">Favourite colours</p>
                <ChoiceChips
                  options={COLORS}
                  selected={profile.favoriteColors || []}
                  onToggle={(value) => toggleArray("favoriteColors", value)}
                  swatches={COLOR_SWATCH}
                  ariaLabel="Favourite colours"
                />
              </div>
              <div>
                <p className="label">Preferred fits</p>
                <ChoiceChips
                  options={FITS}
                  selected={profile.preferredFits || []}
                  onToggle={(value) => toggleArray("preferredFits", value)}
                  ariaLabel="Preferred fits"
                />
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="mt-3 space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold leading-tight text-[var(--ink)]">
                  Budget &amp; occasions.
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Used to frame planner and stylist suggestions in INR.
                </p>
              </div>
              <div className="max-w-xs">
                <label htmlFor="onboarding-budget" className="label">
                  Typical outfit budget (INR)
                </label>
                <input
                  id="onboarding-budget"
                  type="number"
                  min="500"
                  max="200000"
                  step="500"
                  required
                  value={profile.budgetInr ?? ""}
                  onChange={(event) =>
                    update({
                      budgetInr:
                        event.target.value === "" ? "" : Number(event.target.value),
                    })
                  }
                  className="input"
                />
              </div>
              <div>
                <p className="label">Occasions you dress for</p>
                <ChoiceChips
                  options={OCCASIONS}
                  selected={profile.occasions || []}
                  onToggle={(value) => toggleArray("occasions", value)}
                  ariaLabel="Occasions"
                />
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="mt-3 space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold leading-tight text-[var(--ink)]">
                  What should style do for you?
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Choose the goals that matter most right now.
                </p>
              </div>
              <ChoiceChips
                options={FASHION_GOALS}
                selected={profile.goals || []}
                onToggle={(value) => toggleArray("goals", value)}
                ariaLabel="Fashion goals"
              />
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Your snapshot
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <span className="chip chip-accent">
                    Budget {formatInr(Number(profile.budgetInr) || 0)}
                  </span>
                  <span className="chip capitalize">
                    {profile.shoppingCategory || "unisex"}
                  </span>
                  {(profile.styles || []).slice(0, 4).map((style) => (
                    <span key={style} className="chip capitalize">
                      {style}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-xs text-[var(--error-ink)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep((current) => current - 1);
                }}
                className="btn btn-secondary btn-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
            ) : (
              <span />
            )}
            <button type="submit" className="btn btn-primary">
              <span>{step === STEPS.length - 1 ? "Complete profile" : "Continue"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
