/**
 * StylePulse signature intelligence: a deterministic, local-first "Style DNA"
 * snapshot derived from the user's profile, wardrobe and saved looks.
 * Works entirely in the browser with no external service or fabricated claims.
 */
import { COLORS, WARDROBE_TO_CORE_CATEGORY } from "./taxonomy.js";

const STYLE_AXIS_WEIGHTS = {
  minimalist: { minimal: 26, tailored: 8 },
  "smart casual": { minimal: 12, tailored: 16, versatile: 10 },
  classic: { tailored: 20, versatile: 12 },
  formal: { tailored: 26 },
  "old money": { tailored: 24, minimal: 10 },
  streetwear: { bold: 24, versatile: 8 },
  bohemian: { bold: 16, warm: 14 },
  romantic: { warm: 18, bold: 10 },
  athleisure: { bold: 10, versatile: 12 },
  "luxury-inspired": { tailored: 18, bold: 14 },
  "modern fusion": { bold: 18, warm: 16 },
  experimental: { bold: 26 },
};

const NEUTRAL_COLORS = new Set(["ivory", "white", "beige", "cream", "grey", "black", "navy"]);
const WARM_COLORS = new Set(["brown", "orange", "yellow", "red", "burgundy", "pink", "gold", "metallic"]);
const BOLD_COLORS = new Set(["red", "burgundy", "pink", "orange", "yellow", "multicolor", "purple", "blue"]);

const SLOT_LABELS = {
  top: "Tops & shirts",
  bottom: "Trousers, denim & skirts",
  footwear: "Footwear",
  outerwear: "Outerwear",
  accessory: "Accessories",
};

const ARCHETYPES = [
  {
    key: "minimalist",
    label: "The Editorial Minimalist",
    note: "Clean lines, a restrained palette and pieces that work hard together.",
    test: (axes) => axes.minimal >= 55 && axes.bold < 55,
  },
  {
    key: "tailored",
    label: "The Modern Tailor",
    note: "Structure, polish and considered proportions define your wardrobe.",
    test: (axes) => axes.tailored >= 55,
  },
  {
    key: "bold",
    label: "The Statement Curator",
    note: "Colour, volume and expressive pieces are where your style comes alive.",
    test: (axes) => axes.bold >= 55,
  },
  {
    key: "warm",
    label: "The Warm Classicist",
    note: "Rich earth tones, tactile fabrics and effortless, welcoming polish.",
    test: (axes) => axes.warm >= 52,
  },
  {
    key: "versatile",
    label: "The Versatile Pragmatist",
    note: "A wardrobe built for real life — adaptable from desk to dinner.",
    test: (axes) => axes.versatile >= 52,
  },
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function normaliseStyleKey(style) {
  return String(style || "").trim().toLowerCase().replace(/\s+/g, "-");
}

export function computeStyleDna(profile = {}, wardrobe = [], savedOutfits = []) {
  const items = Array.isArray(wardrobe) ? wardrobe : [];
  const looks = Array.isArray(savedOutfits) ? savedOutfits : [];
  const styles = Array.isArray(profile?.styles) ? profile.styles : [];
  const favoriteColors = Array.isArray(profile?.favoriteColors) ? profile.favoriteColors : [];
  const occasions = Array.isArray(profile?.occasions) ? profile.occasions : [];
  const goals = Array.isArray(profile?.goals) ? profile.goals : [];
  const hasProfile = Boolean(profile?.onboardingCompleted) || styles.length > 0;

  const axes = {
    minimal: 18,
    tailored: 16,
    bold: 14,
    warm: 14,
    versatile: 18,
  };

  for (const rawStyle of styles) {
    const key = normaliseStyleKey(rawStyle);
    const normalizedSpaced = key.replace(/-/g, " ");
    const weights = STYLE_AXIS_WEIGHTS[key] || STYLE_AXIS_WEIGHTS[normalizedSpaced];
    if (!weights) continue;
    for (const [axis, value] of Object.entries(weights)) {
      axes[axis] += value;
    }
  }

  const colorPool = favoriteColors.length
    ? favoriteColors
    : items.map((item) => item.color).filter((color) => COLORS.includes(color));

  for (const color of colorPool) {
    if (NEUTRAL_COLORS.has(color)) {
      axes.minimal += 4;
      axes.versatile += 3;
    }
    if (WARM_COLORS.has(color)) axes.warm += 5;
    if (BOLD_COLORS.has(color)) axes.bold += 4;
  }

  const categoryCounts = items.reduce((acc, item) => {
    const core = WARDROBE_TO_CORE_CATEGORY[item?.category] || "other";
    acc[core] = (acc[core] || 0) + 1;
    return acc;
  }, {});

  const ownedCategories = Object.keys(categoryCounts).filter((key) => categoryCounts[key] > 0);
  axes.versatile += Math.min(ownedCategories.length * 7, 28);
  axes.tailored += Math.min((categoryCounts.outerwear || 0) * 5, 10);
  axes.bold += Math.min((categoryCounts.dress || 0) * 4, 8);
  axes.warm += Math.min(items.filter((item) => WARM_COLORS.has(item.color)).length * 2, 12);

  if (occasions.length >= 3) axes.versatile += 6;
  if (goals.some((goal) => /capsule|versatile|less/i.test(goal))) axes.versatile += 5;
  if (goals.some((goal) => /statement|experiment|colour|color/i.test(goal))) axes.bold += 5;
  if (goals.some((goal) => /polish|work|tailor/i.test(goal))) axes.tailored += 5;

  if (looks.length > 0) axes.versatile += Math.min(looks.length * 2, 8);

  const boundedAxes = {
    minimal: clamp(axes.minimal),
    tailored: clamp(axes.tailored),
    bold: clamp(axes.bold),
    warm: clamp(axes.warm),
    versatile: clamp(axes.versatile),
  };

  if (!hasProfile && items.length === 0) {
    // Neutral starting point for brand-new visitors; clearly labelled in UI as a baseline.
    Object.assign(boundedAxes, {
      minimal: 48,
      tailored: 42,
      bold: 38,
      warm: 40,
      versatile: 45,
    });
  }

  const sortedAxes = Object.entries(boundedAxes).sort((a, b) => b[1] - a[1]);
  const archetype =
    ARCHETYPES.find((entry) => entry.test(boundedAxes)) ||
    ARCHETYPES.find((entry) => entry.key === sortedAxes[0][0]) ||
    ARCHETYPES[4];

  const palette = [...new Set(colorPool)].slice(0, 6);
  const derivedPalette =
    palette.length > 0
      ? palette
      : [...new Set(items.map((item) => item.color).filter(Boolean))].slice(0, 6);

  const requiredSlots = ["top", "bottom", "footwear"];
  if (occasions.some((occ) => /work|party|date|festive|wedding/i.test(occ)) || styles.length > 0) {
    requiredSlots.push("outerwear", "accessory");
  }
  const gaps = requiredSlots
    .filter((slot) => !categoryCounts[slot])
    .map((slot) => ({
      slot,
      label: SLOT_LABELS[slot] || slot,
      suggestion:
        slot === "footwear"
          ? "Add one neutral everyday pair and one occasion pair to unlock more complete plans."
          : slot === "outerwear"
            ? "A structured layer lets your planner adapt looks for cooler evenings and workdays."
            : slot === "accessory"
              ? "A bag, scarf or watch finishes a look and adds colour control."
              : `Add a ${slot} you reach for often so the planner can build from owned pieces.`,
    }));

  const pricedItems = items.filter(
    (item) => Number.isFinite(Number(item.purchasePriceInr)) && Number(item.purchasePriceInr) > 0
  );
  const costPerWearItems = pricedItems.map((item) => {
    const wears = Math.max(1, Number(item.wearCount) || 1);
    const cpw = Number(item.purchasePriceInr) / wears;
    return {
      id: item.id,
      name: item.name,
      priceInr: Number(item.purchasePriceInr),
      wearCount: wears,
      costPerWear: Math.round(cpw),
    };
  });
  const averageCostPerWear = costPerWearItems.length
    ? Math.round(
        costPerWearItems.reduce((sum, item) => sum + item.costPerWear, 0) /
          costPerWearItems.length
      )
    : null;

  const insights = [];
  if (items.length === 0) {
    insights.push("Add your first wardrobe pieces to unlock owned-piece planning and gap analysis.");
  } else {
    insights.push(
      `${items.length} owned ${items.length === 1 ? "piece" : "pieces"} across ${ownedCategories.length || 1} ${ownedCategories.length === 1 ? "category" : "categories"} — ${boundedAxes.versatile >= 60 ? "a versatile foundation" : "a focused foundation"}.`
    );
  }
  if (gaps.length > 0 && items.length > 0) {
    insights.push(`Wardrobe gaps spotted: ${gaps.map((gap) => gap.label).join(", ")}.`);
  } else if (gaps.length === 0) {
    insights.push("Every core slot is covered — your planner can build complete head-to-toe looks.");
  }
  if (averageCostPerWear !== null) {
    insights.push(
      `Average cost-per-wear across ${costPerWearItems.length} priced ${costPerWearItems.length === 1 ? "piece" : "pieces"}: ₹${averageCostPerWear.toLocaleString("en-IN")}.`
    );
  } else if (items.length > 0) {
    insights.push("Add a purchase price and wear count to any piece to start tracking cost-per-wear.");
  }
  if (looks.length > 0) {
    insights.push(`You have saved ${looks.length} analysed ${looks.length === 1 ? "look" : "looks"} to your Lookbook.`);
  }

  return {
    archetype,
    axes: boundedAxes,
    axisOrder: [
      { key: "minimal", label: "Minimalism" },
      { key: "tailored", label: "Tailoring" },
      { key: "bold", label: "Boldness" },
      { key: "warm", label: "Warmth" },
      { key: "versatile", label: "Versatility" },
    ],
    palette: derivedPalette,
    gaps,
    categoryCounts,
    costPerWearItems: costPerWearItems.sort((a, b) => a.costPerWear - b.costPerWear),
    averageCostPerWear,
    insights,
    styleCount: styles.length,
    wardrobeCount: items.length,
    savedLookCount: looks.length,
    isBaseline: !hasProfile && items.length === 0,
  };
}
