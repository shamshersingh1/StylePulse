"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Shirt, User } from "lucide-react";
import {
  loadUserProfile,
  loadWardrobeItems,
  loadSavedOutfits,
} from "@/lib/storage";
import { useIsClient } from "@/lib/useIsClient";
import { formatInr } from "@/lib/matching";

export default function HomePersonalisation() {
  const hydrated = useIsClient();

  const data = useMemo(() => {
    if (!hydrated) return null;
    const profile = loadUserProfile();
    const wardrobe = loadWardrobeItems();
    const outfits = loadSavedOutfits().outfits;
    return { profile, wardrobeCount: wardrobe.length, looksCount: outfits.length };
  }, [hydrated]);

  if (!hydrated || !data) {
    return (
      <div className="personal-bar" aria-hidden="true">
        <div className="flex flex-col gap-2">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton h-5 w-64 max-w-full" />
          <div className="skeleton h-3 w-80 max-w-full" />
        </div>
      </div>
    );
  }

  const { profile, wardrobeCount, looksCount } = data;

  if (!profile.onboardingCompleted) {
    return (
      <div className="personal-bar">
        <div className="flex min-w-0 items-start gap-3">
          <span className="atelier-icon shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Your personal style studio
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-[var(--ink)]">
              Make StylePulse yours in two minutes.
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--ink-muted)]">
              Share your style mood, favourite palette and budget so your wardrobe,
              outfit planner and AI stylist recommendations feel genuinely personal.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/onboarding" className="btn btn-primary btn-sm">
            <span>Start style onboarding</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link href="/discover" className="btn btn-secondary btn-sm">
            Explore Discover
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="personal-bar">
      <div className="flex min-w-0 items-start gap-3">
        <span className="atelier-icon shrink-0">
          <User className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)]">
            Welcome back{profile.name ? `, ${profile.name}` : ""}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-[var(--ink)]">
            {profile.styles?.length
              ? `${profile.styles.slice(0, 2).join(" · ")} energy, tailored for you.`
              : "Your style space is ready."}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {profile.city ? <span className="chip">{profile.city}</span> : null}
            <span className="chip">Budget {formatInr(profile.budgetInr)}</span>
            <span className="chip chip-accent">
              <Shirt className="h-3 w-3" aria-hidden="true" />
              {wardrobeCount} wardrobe {wardrobeCount === 1 ? "piece" : "pieces"}
            </span>
            <span className="chip">{looksCount} saved {looksCount === 1 ? "look" : "looks"}</span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/wardrobe" className="btn btn-primary btn-sm">
          Open wardrobe
        </Link>
        <Link href="/planner" className="btn btn-secondary btn-sm">
          Plan a look
        </Link>
        <Link href="/profile" className="btn btn-quiet btn-sm">
          Edit profile
        </Link>
      </div>
    </div>
  );
}
