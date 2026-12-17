import { CATALOGUE } from "./catalogue.js";
import { WARDROBE_TO_CORE_CATEGORY } from "./taxonomy.js";

function mapWardrobeCategory(cat) {
  const normalized = String(cat || "").trim().toLowerCase();
  return WARDROBE_TO_CORE_CATEGORY[normalized] || "top";
}

function scoreCandidate(item, { preferredColor, preferredStyle, season, isWardrobe }) {
  let score = isWardrobe ? 100 : 0; // Always prioritize user's actual wardrobe items
  const colors = Array.isArray(item.colors) ? item.colors : item.color ? [item.color] : [];
  if (preferredColor && preferredColor !== "any" && colors.includes(preferredColor)) {
    score += 12;
  }
  const styles = Array.isArray(item.styles) ? item.styles : [];
  if (preferredStyle && preferredStyle !== "any") {
    const normalizedStyle = preferredStyle.replace(/\s+/g, "-").toLowerCase();
    if (styles.includes(normalizedStyle)) score += 8;
  }
  if (season && item.season && (item.season === season || item.season === "all-season")) {
    score += 5;
  }
  return score;
}

/**
 * Deterministic wardrobe-first outfit generator.
 * Never pretends a suggested catalogue piece is owned in the user's wardrobe.
 */
export function generateWardrobeOutfit({
  wardrobe = [],
  occasion = "everyday",
  weather = "warm & sunny",
  style = "any",
  preferredColor = "any",
  budget = 8000,
  mode = "wardrobe-plus-shopping", // "wardrobe-only" | "wardrobe-plus-shopping"
  excludeIds = [],
} = {}) {
  const excluded = new Set(excludeIds);
  const season = weather.includes("winter")
    ? "winter"
    : weather.includes("monsoon")
      ? "monsoon"
      : "summer";

  const normalizedWardrobe = wardrobe
    .filter((w) => w && !excluded.has(w.id))
    .map((w) => ({
      id: w.id,
      name: w.name,
      coreCategory: mapWardrobeCategory(w.category),
      wardrobeCategory: w.category,
      colors: [w.color].filter(Boolean),
      season: w.season || "all-season",
      brand: w.brand || "Your Closet",
      imageDataUrl: w.imageDataUrl || "",
      source: "wardrobe",
      priceInr: 0,
    }));

  const slots = ["top", "bottom", "footwear", "accessory"];
  const picked = {};
  const missingSlots = [];

  for (const slot of slots) {
    const wardrobeCandidates = normalizedWardrobe
      .filter((w) => w.coreCategory === slot)
      .sort(
        (a, b) =>
          scoreCandidate(b, { preferredColor, preferredStyle: style, season, isWardrobe: true }) -
          scoreCandidate(a, { preferredColor, preferredStyle: style, season, isWardrobe: true })
      );

    if (wardrobeCandidates.length > 0) {
      picked[slot] = wardrobeCandidates[0];
      continue;
    }

    if (mode === "wardrobe-only") {
      missingSlots.push(slot);
      continue;
    }

    const demoCandidates = CATALOGUE.filter(
      (c) =>
        !excluded.has(c.id) &&
        c.category === slot &&
        (typeof budget !== "number" || budget <= 0 || c.priceInr <= budget)
    ).sort(
      (a, b) =>
        scoreCandidate(b, { preferredColor, preferredStyle: style, season, isWardrobe: false }) -
        scoreCandidate(a, { preferredColor, preferredStyle: style, season, isWardrobe: false })
    );

    if (demoCandidates.length > 0) {
      const topPick = demoCandidates[0];
      picked[slot] = {
        id: topPick.id,
        name: topPick.name,
        coreCategory: topPick.category,
        colors: topPick.colors,
        brand: topPick.brand,
        priceInr: topPick.priceInr,
        source: "suggested",
      };
    } else {
      missingSlots.push(slot);
    }
  }

  const ownedCount = Object.values(picked).filter((i) => i.source === "wardrobe").length;
  const suggestedCount = Object.values(picked).filter((i) => i.source === "suggested").length;

  const explanation =
    ownedCount > 0
      ? `Built around ${ownedCount} piece${ownedCount === 1 ? "" : "s"} from your digital wardrobe for ${occasion.replace("-", " ")} in ${weather} weather${
          suggestedCount > 0
            ? `, with ${suggestedCount} clearly marked Demo suggestion${suggestedCount === 1 ? "" : "s"} to complete missing slots.`
            : "."
        }`
      : mode === "wardrobe-only"
        ? "No matching items were found in your wardrobe yet. Add pieces in My Wardrobe or switch to Wardrobe + Demo Suggestions."
        : `Your wardrobe has no matching items yet, so this look uses ${suggestedCount} Demo Catalogue suggestion${suggestedCount === 1 ? "" : "s"} within ₹${budget}.`;

  const pickedColors = [
    ...new Set(Object.values(picked).flatMap((item) => item.colors || [])),
  ];

  return {
    id: `plan-${Date.now()}`,
    occasion,
    weather,
    style,
    mode,
    slots: picked,
    missingSlots,
    ownedCount,
    suggestedCount,
    explanation,
    colorCoordination:
      pickedColors.length > 0
        ? `Coordinates ${pickedColors.join(", ")} tones for a balanced silhouette.`
        : "Add wardrobe items to unlock tailored colour coordination.",
    stylingTip:
      weather.includes("monsoon")
        ? "Opt for cropped hems or ankle-length silhouettes and water-friendly footwear."
        : weather.includes("winter")
          ? "Layer with a structured jacket or knitwear for warmth without bulk."
          : "Keep proportions balanced—pair relaxed tops with cleaner, structured bottoms.",
  };
}
