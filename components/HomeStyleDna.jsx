"use client";

import { useMemo } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { loadSavedOutfits, loadUserProfile, loadWardrobeItems } from "@/lib/storage";
import { computeStyleDna } from "@/lib/styleDna";
import StyleDnaPanel from "@/components/StyleDnaPanel";

export default function HomeStyleDna() {
  const hydrated = useIsClient();
  const dna = useMemo(() => {
    if (!hydrated) return null;
    return computeStyleDna(
      loadUserProfile(),
      loadWardrobeItems(),
      loadSavedOutfits().outfits
    );
  }, [hydrated]);

  if (!dna) {
    return (
      <div className="dna-panel" aria-hidden="true">
        <div className="skeleton h-3 w-36 bg-white/10" />
        <div className="skeleton mt-4 h-10 w-72 max-w-full bg-white/10" />
        <div className="skeleton mt-3 h-3 w-full max-w-xl bg-white/10" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-36 w-full bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  return <StyleDnaPanel data={dna} showCta />;
}
