const SESSION_ANALYSIS_KEY = "stylepulse_current_session";
const SESSION_STYLIST_KEY = "stylepulse_current_stylist";
const SESSION_SELECTED_KEY = "stylepulse_selected_products";
const SAVED_OUTFITS_KEY = "stylepulse_saved_outfits";

function hasWindow() {
  return typeof window !== "undefined";
}

export function saveCurrentSession(payload) {
  if (!hasWindow()) {
    return { ok: false, error: "Browser session storage is unavailable." };
  }
  try {
    window.sessionStorage.setItem(SESSION_ANALYSIS_KEY, JSON.stringify(payload));
    window.sessionStorage.removeItem(SESSION_STYLIST_KEY);
    window.sessionStorage.removeItem(SESSION_SELECTED_KEY);
    return { ok: true };
  } catch (err) {
    if (isQuotaError(err)) {
      return {
        ok: false,
        error: "Session storage is full. Please close unused tabs or clear site data and try again.",
      };
    }
    return {
      ok: false,
      error: "Unable to save outfit analysis in browser session storage.",
    };
  }
}

export function loadCurrentSession() {
  if (!hasWindow()) return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_ANALYSIS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.analysis) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSelectedProductIds(ids) {
  if (!hasWindow()) return;
  try {
    window.sessionStorage.setItem(SESSION_SELECTED_KEY, JSON.stringify(ids));
  } catch {
    // Ignore
  }
}

export function loadSelectedProductIds() {
  if (!hasWindow()) return [];
  try {
    const raw = window.sessionStorage.getItem(SESSION_SELECTED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function saveCurrentStylistAdvice(advice) {
  if (!hasWindow()) return;
  try {
    window.sessionStorage.setItem(SESSION_STYLIST_KEY, JSON.stringify(advice));
  } catch {
    // Ignore
  }
}

export function loadCurrentStylistAdvice() {
  if (!hasWindow()) return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STYLIST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Reads saved outfits from localStorage, recovering safely from corrupt JSON.
 * Returns { outfits: Array, hadCorruptData: boolean }.
 */
export function loadSavedOutfits() {
  if (!hasWindow()) return { outfits: [], hadCorruptData: false };
  try {
    const raw = window.localStorage.getItem(SAVED_OUTFITS_KEY);
    if (!raw) return { outfits: [], hadCorruptData: false };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { outfits: [], hadCorruptData: true };
    }
    const valid = parsed.filter(
      (entry) =>
        entry &&
        typeof entry === "object" &&
        typeof entry.id === "string" &&
        typeof entry.savedAt === "string" &&
        entry.analysis &&
        typeof entry.analysis === "object"
    );
    return {
      outfits: valid,
      hadCorruptData: valid.length !== parsed.length,
    };
  } catch {
    return { outfits: [], hadCorruptData: true };
  }
}

function isQuotaError(err) {
  return (
    err instanceof DOMException &&
    (err.name === "QuotaExceededError" ||
      err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
      err.code === 22)
  );
}

/**
 * Persists a new outfit into localStorage, handling QuotaExceededError gracefully.
 */
export function saveOutfitToStorage(outfit) {
  if (!hasWindow()) {
    return { ok: false, error: "Browser storage is unavailable." };
  }

  const { outfits } = loadSavedOutfits();
  const next = [outfit, ...outfits];

  try {
    window.localStorage.setItem(SAVED_OUTFITS_KEY, JSON.stringify(next));
    return { ok: true, outfits: next };
  } catch (err) {
    if (isQuotaError(err)) {
      return {
        ok: false,
        error:
          "Browser storage is full. Please remove an older saved outfit on the Saved page and try again.",
      };
    }
    return {
      ok: false,
      error: "Unable to save outfit to browser storage.",
    };
  }
}

export function removeSavedOutfit(id) {
  if (!hasWindow()) return [];
  const { outfits } = loadSavedOutfits();
  const next = outfits.filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(SAVED_OUTFITS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearSavedOutfits() {
  if (!hasWindow()) return;
  try {
    window.localStorage.removeItem(SAVED_OUTFITS_KEY);
  } catch {
    // Ignore
  }
}
