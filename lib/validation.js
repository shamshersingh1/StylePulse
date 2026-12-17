import {
  ALLOWED_IMAGE_TYPES,
  CATEGORIES,
  COLORS,
  MAX_UPLOAD_BYTES,
  PATTERNS,
  SEASONS,
  STYLES,
  WARDROBE_CATEGORIES,
} from "./taxonomy.js";

const CATEGORY_SET = new Set(CATEGORIES);
const COLOR_SET = new Set(COLORS);
const PATTERN_SET = new Set(PATTERNS);
const STYLE_SET = new Set(STYLES);
const WARDROBE_CATEGORY_SET = new Set(WARDROBE_CATEGORIES);
const SEASON_SET = new Set(SEASONS);

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeStringArray(value, allowedSet = null) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const result = [];

  for (const entry of value) {
    if (!isNonEmptyString(entry)) continue;
    const normalized = entry.trim().toLowerCase();
    if (allowedSet && !allowedSet.has(normalized)) continue;
    if (!seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
}

/**
 * Validates an uploaded image's MIME type and byte size.
 */
export function validateImagePayload({ mimeType, size, maxBytes = MAX_UPLOAD_BYTES }) {
  if (!mimeType || !ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    return {
      ok: false,
      error: "Unsupported file type. Please upload a JPG, PNG, or WEBP image.",
    };
  }

  if (typeof size !== "number" || size <= 0) {
    return {
      ok: false,
      error: "The uploaded file is empty. Please choose a valid image.",
    };
  }

  if (size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return {
      ok: false,
      error: `Image exceeds the ${limitMb} MB limit. Please choose a smaller photo.`,
    };
  }

  return { ok: true };
}

/**
 * Validates and normalizes the structured outfit analysis JSON from Gemini.
 */
export function validateAnalysisResponse(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Analysis response must be a JSON object." };
  }

  if (typeof raw.isOutfit !== "boolean") {
    return { ok: false, error: "Analysis response is missing a valid isOutfit flag." };
  }

  const aesthetics = normalizeStringArray(raw.aesthetics).slice(0, 6);
  const occasions = normalizeStringArray(raw.occasions).slice(0, 6);

  if (!raw.isOutfit) {
    return {
      ok: true,
      data: {
        isOutfit: false,
        items: [],
        aesthetics,
        occasions,
      },
    };
  }

  if (!Array.isArray(raw.items) || raw.items.length === 0) {
    return {
      ok: false,
      error: "Outfit analysis returned no valid clothing items.",
    };
  }

  const validatedItems = [];
  for (const item of raw.items) {
    if (!item || typeof item !== "object") continue;

    const category = isNonEmptyString(item.category)
      ? item.category.trim().toLowerCase()
      : "";
    const pattern = isNonEmptyString(item.pattern)
      ? item.pattern.trim().toLowerCase()
      : "";
    const colors = normalizeStringArray(item.colors, COLOR_SET);
    const styles = normalizeStringArray(item.styles, STYLE_SET);

    if (
      !CATEGORY_SET.has(category) ||
      !PATTERN_SET.has(pattern) ||
      colors.length === 0 ||
      styles.length === 0
    ) {
      continue;
    }

    validatedItems.push({ category, colors, pattern, styles });
  }

  if (validatedItems.length === 0) {
    return {
      ok: false,
      error: "Outfit items did not match the supported fashion taxonomy.",
    };
  }

  return {
    ok: true,
    data: {
      isOutfit: true,
      items: validatedItems,
      aesthetics,
      occasions,
    },
  };
}

/**
 * Validates the AI stylist JSON and discards any unknown product IDs.
 */
export function validateStylistResponse(raw, validProductIds) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Stylist response must be a JSON object." };
  }

  const idSet =
    validProductIds instanceof Set
      ? validProductIds
      : new Set(Array.isArray(validProductIds) ? validProductIds : []);

  const colorAdvice = isNonEmptyString(raw.colorAdvice)
    ? raw.colorAdvice.trim()
    : "";
  if (!colorAdvice) {
    return { ok: false, error: "Stylist response is missing color advice." };
  }

  const combinations = [];
  if (Array.isArray(raw.combinations)) {
    for (const combo of raw.combinations) {
      if (!combo || typeof combo !== "object") continue;
      const title = isNonEmptyString(combo.title) ? combo.title.trim() : "";
      const description = isNonEmptyString(combo.description)
        ? combo.description.trim()
        : "";
      const stylingTip = isNonEmptyString(combo.stylingTip)
        ? combo.stylingTip.trim()
        : "";
      const itemIds = Array.isArray(combo.itemIds)
        ? [...new Set(combo.itemIds.filter((id) => isNonEmptyString(id) && idSet.has(id)))]
        : [];

      if (title && description && itemIds.length > 0) {
        combinations.push({
          title,
          description,
          itemIds,
          stylingTip,
        });
      }
    }
  }

  const budgetAlternatives = [];
  if (Array.isArray(raw.budgetAlternatives)) {
    for (const alt of raw.budgetAlternatives) {
      if (!alt || typeof alt !== "object") continue;
      const alternativeId = isNonEmptyString(alt.alternativeId)
        ? alt.alternativeId.trim()
        : "";
      const originalItemId = isNonEmptyString(alt.originalItemId)
        ? alt.originalItemId.trim()
        : "";
      const reason = isNonEmptyString(alt.reason) ? alt.reason.trim() : "";

      if (!idSet.has(alternativeId) || !reason) continue;

      budgetAlternatives.push({
        originalItemId: idSet.has(originalItemId) ? originalItemId : null,
        alternativeId,
        reason,
      });
    }
  }

  if (combinations.length === 0) {
    return {
      ok: false,
      error: "Stylist could not form valid combinations from the catalogue.",
    };
  }

  return {
    ok: true,
    data: {
      combinations,
      colorAdvice,
      budgetAlternatives,
    },
  };
}

/**
 * Validates Gemini vision output for single-garment wardrobe item detection.
 */
export function validateWardrobeDetectResponse(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Detection response must be a JSON object." };
  }

  const name = isNonEmptyString(raw.name) ? raw.name.trim().slice(0, 80) : "";
  const categoryRaw = isNonEmptyString(raw.category)
    ? raw.category.trim().toLowerCase()
    : "";
  const colorRaw = isNonEmptyString(raw.color) ? raw.color.trim().toLowerCase() : "";
  const seasonRaw = isNonEmptyString(raw.season) ? raw.season.trim().toLowerCase() : "";
  const clothingType = isNonEmptyString(raw.clothingType)
    ? raw.clothingType.trim().slice(0, 60)
    : "";

  const category = WARDROBE_CATEGORY_SET.has(categoryRaw) ? categoryRaw : "tops";
  const color = COLOR_SET.has(colorRaw) ? colorRaw : "black";
  const season = SEASON_SET.has(seasonRaw) ? seasonRaw : "all-season";

  if (!name) {
    return { ok: false, error: "Could not identify a clothing item name." };
  }

  return {
    ok: true,
    data: {
      name,
      category,
      color,
      season,
      clothingType: clothingType || category,
    },
  };
}
