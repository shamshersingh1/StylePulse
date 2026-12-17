"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Sparkles } from "lucide-react";
import { INSPIRATION_LOOKS } from "@/lib/inspiration";
import { saveCurrentSession } from "@/lib/storage";
import { COLOR_SWATCH } from "@/lib/colorSwatches";

const SAMPLES = INSPIRATION_LOOKS.slice(0, 3);

export default function HomeSampleLooks() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(SAMPLES[0].id);
  const [error, setError] = useState("");
  const selected = SAMPLES.find((look) => look.id === selectedId) || SAMPLES[0];

  function handleOpenAnalysis() {
    setError("");
    const result = saveCurrentSession({
      analysis: selected.analysisSeed,
      thumbnailDataUrl: "",
      analyzedAt: new Date().toISOString(),
    });
    if (!result.ok) {
      setError(result.error || "Unable to open this sample analysis in this browser.");
      return;
    }
    router.push("/results");
  }

  return (
    <div className="home-demo-card" aria-label="Interactive outfit analysis demo">
      <div className="home-demo-media">
        <Image
          key={selected.id}
          src={selected.image}
          alt={selected.imageAlt}
          fill
          sizes="(max-width: 860px) 100vw, 30vw"
          className="object-cover"
        />
        <div className="home-demo-media-label">
          <span>Sample analysis · {selected.style}</span>
          <strong>{selected.title}</strong>
        </div>
      </div>
      <div className="home-demo-body">
        <div className="home-demo-switcher" role="group" aria-label="Choose a sample look">
          {SAMPLES.map((look, index) => (
            <button
              key={look.id}
              type="button"
              aria-pressed={selected.id === look.id}
              onClick={() => setSelectedId(look.id)}
              className="home-demo-tab"
            >
              Sample 0{index + 1}
            </button>
          ))}
        </div>

        <p className="home-demo-note">
          Live preview of what StylePulse detects from a curated sample look. Choose a
          sample, inspect the breakdown, then open the full analysis experience.
        </p>

        <div className="home-demo-items">
          {selected.analysisSeed.items.map((item) => (
            <div key={`${selected.id}-${item.category}`} className="home-demo-item">
              <strong>{item.category}</strong>
              <span>
                {item.colors.map((color) => (
                  <span
                    key={color}
                    className="swatch-dot"
                    style={{ backgroundColor: COLOR_SWATCH[color] || "#ccc" }}
                    title={color}
                    aria-hidden="true"
                  />
                ))}
                {item.colors.join(" · ")} · {item.pattern}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {selected.analysisSeed.aesthetics.map((aesthetic) => (
            <span
              key={aesthetic}
              className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-medium capitalize text-[#e6dcf7]"
            >
              {aesthetic}
            </span>
          ))}
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-300/40 bg-red-500/10 px-3 py-2 text-[11px] text-red-100"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleOpenAnalysis}
          className="btn btn-primary btn-sm mt-auto self-start"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Open full analysis</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
