import Link from "next/link";
import { ArrowRight, Check, Sparkles, Dna, Wallet } from "lucide-react";
import { COLOR_SWATCH } from "@/lib/colorSwatches";

function formatInrShort(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

export default function StyleDnaPanel({
  data,
  compact = false,
  showCta = false,
  className = "",
}) {
  if (!data) return null;

  const {
    archetype,
    axes,
    axisOrder,
    palette,
    gaps,
    costPerWearItems,
    averageCostPerWear,
    insights,
    isBaseline,
  } = data;

  if (compact) {
    return (
      <section
        className={`dna-panel dna-panel-embedded ${className}`}
        aria-label="Wardrobe intelligence"
      >
        <div className="dna-header">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" /> WARDROBE INTELLIGENCE
            </p>
            <h2>
              Style DNA &amp; <em>wardrobe gaps.</em>
            </h2>
            <p>
              Live insight from the pieces you have saved. Add purchase price and wear
              counts to start tracking cost-per-wear.
            </p>
          </div>
          <span className="dna-badge">
            <Dna className="h-3.5 w-3.5" aria-hidden="true" /> {archetype.label}
          </span>
        </div>

        <div className="dna-grid">
          <div className="dna-card">
            <p className="dna-card-label">
              Wardrobe gaps <span>{gaps.length === 0 ? "covered" : `${gaps.length} to build`}</span>
            </p>
            {gaps.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                Every core slot is covered — your planner can build complete head-to-toe
                looks from owned pieces.
              </p>
            ) : (
              <>
                <div className="dna-gap-list">
                  {gaps.map((gap) => (
                    <span key={gap.slot} className="dna-gap-chip">
                      Missing: {gap.label}
                    </span>
                  ))}
                </div>
                <ul className="dna-insights">
                  {gaps.slice(0, 2).map((gap) => (
                    <li key={gap.slot}>
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{gap.suggestion}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="dna-card">
            <p className="dna-card-label">
              Cost-per-wear{" "}
              <span>
                {averageCostPerWear !== null
                  ? `avg ${formatInrShort(averageCostPerWear)}`
                  : "needs data"}
              </span>
            </p>
            {costPerWearItems.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                {insights.find((line) => /cost-per-wear/i.test(line)) ||
                  "Add purchase price and wear count to a piece to calculate cost-per-wear."}
              </p>
            ) : (
              <div className="dna-cpw">
                {costPerWearItems.slice(0, 4).map((item) => (
                  <div key={item.id} className="dna-cpw-row">
                    <span>
                      {item.name} · {item.wearCount}{" "}
                      {item.wearCount === 1 ? "wear" : "wears"}
                    </span>
                    <span>{formatInrShort(item.costPerWear)} / wear</span>
                  </div>
                ))}
              </div>
            )}
            <p className="dna-footnote">
              Cost-per-wear is calculated as purchase price divided by times worn. No
              data leaves your browser.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`dna-panel ${className}`}
      aria-label="Style DNA and wardrobe intelligence"
    >
      <div className="dna-header">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" /> SIGNATURE INTELLIGENCE
          </p>
          <h2>
            Your Style DNA, <em>in motion.</em>
          </h2>
          <p>
            {isBaseline
              ? "This is your starting baseline. Complete onboarding and add wardrobe pieces to sharpen your Style DNA, spot gaps and track cost-per-wear."
              : "A living read of your palette, style instincts, wardrobe gaps and cost-per-wear — computed privately from your profile and saved pieces."}
          </p>
        </div>
        {showCta ? (
          <div className="flex flex-wrap gap-2 pt-1">
            <Link href="/onboarding" className="btn btn-primary btn-sm">
              {isBaseline ? "Start onboarding" : "Refine profile"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link href="/wardrobe" className="btn btn-secondary btn-sm">
              Open wardrobe
            </Link>
          </div>
        ) : (
          <span className="dna-badge">
            <Dna className="h-3.5 w-3.5" aria-hidden="true" />
            {isBaseline ? "Baseline" : "Live from your data"}
          </span>
        )}
      </div>

      <div className="dna-grid">
        <div className="dna-card dna-est">
          <div>
            <p className="dna-est-label">Your style archetype</p>
            <h3>{archetype.label}</h3>
            <p>{archetype.note}</p>
          </div>
          <div>
            <p className="dna-est-label">Signature palette</p>
            <div className="dna-palette mt-2">
              {palette.length > 0 ? (
                palette.map((color) => (
                  <span key={color} className="dna-palette-chip">
                    <span
                      className="swatch-dot"
                      style={{ backgroundColor: COLOR_SWATCH[color] || "var(--stone)" }}
                      aria-hidden="true"
                    />
                    {color}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-[var(--stone)]">
                  Add favourite colours in onboarding or profile.
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="dna-card">
          <p className="dna-card-label">
            Style signature <span>0–100 balance</span>
          </p>
          <div className="dna-axes">
            {axisOrder.map((axis) => (
              <div key={axis.key} className="dna-axis">
                <span>{axis.label}</span>
                <div className="dna-bar">
                  <div
                    className="dna-bar-fill"
                    style={{ width: `${axes[axis.key]}%` }}
                  />
                </div>
                <span className="dna-axis-value">{axes[axis.key]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dna-card">
          <p className="dna-card-label">
            Wardrobe gaps <span>{gaps.length === 0 ? "all covered" : `${gaps.length} to build`}</span>
          </p>
          {gaps.length === 0 ? (
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
              Every core slot is covered. Your planner can build complete looks from
              your own wardrobe.
            </p>
          ) : (
            <div className="dna-gap-list">
              {gaps.map((gap) => (
                <span key={gap.slot} className="dna-gap-chip">
                  {gap.label}
                </span>
              ))}
            </div>
          )}
          <ul className="dna-insights">
            {insights.slice(0, 2).map((line) => (
              <li key={line}>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="dna-card">
          <p className="dna-card-label">
            Cost-per-wear{" "}
            <span>
              {averageCostPerWear !== null
                ? `avg ${formatInrShort(averageCostPerWear)}`
                : "add prices to unlock"}
            </span>
          </p>
          {costPerWearItems.length === 0 ? (
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
              Add an optional purchase price and wear count to wardrobe pieces to
              reveal which pieces are earning their place. No figures are invented.
            </p>
          ) : (
            <div className="dna-cpw">
              {costPerWearItems.slice(0, 4).map((item) => (
                <div key={item.id} className="dna-cpw-row">
                  <span>
                    {item.name} · {item.wearCount}{" "}
                    {item.wearCount === 1 ? "wear" : "wears"}
                  </span>
                  <span>{formatInrShort(item.costPerWear)} / wear</span>
                </div>
              ))}
            </div>
          )}
          <ul className="dna-insights">
            {insights
              .filter((line) => /cost-per-wear|saved|Lookbook/i.test(line))
              .slice(0, 2)
              .map((line) => (
                <li key={line}>
                  <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <p className="dna-footnote">
        Computed on-device from your StylePulse profile, Digital Wardrobe and saved looks.
        StylePulse does not invent spending data, wardrobe items or retail inventory.
      </p>
    </section>
  );
}
