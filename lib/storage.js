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

/* ============================================================================
 * StylePulse V2 Storage Repository (Local Browser Adapter)
 * Structured with stable keys & error handling so a cloud/DB adapter can be
 * swapped in when authentication and database credentials are configured.
 * ========================================================================== */

const PROFILE_KEY = "stylepulse_user_profile_v2";
const WARDROBE_KEY = "stylepulse_wardrobe_v2";
const SAVED_INSPIRATION_KEY = "stylepulse_saved_inspiration_v2";
const SAVED_PRODUCTS_KEY = "stylepulse_saved_products_v2";
const COLLECTIONS_KEY = "stylepulse_collections_v2";
const FEEDBACK_KEY = "stylepulse_feedback_v2";
const SAVED_PLANS_KEY = "stylepulse_saved_plans_v2";

function safeReadLocal(key, fallback) {
  if (!hasWindow()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteLocal(key, value) {
  if (!hasWindow()) {
    return { ok: false, error: "Browser storage is unavailable." };
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    if (isQuotaError(err)) {
      return {
        ok: false,
        error: "Browser storage is full. Please remove older items or clear data in Profile.",
      };
    }
    return { ok: false, error: "Unable to save data to browser storage." };
  }
}

export const DEFAULT_USER_PROFILE = {
  name: "",
  city: "",
  onboardingCompleted: false,
  styles: [],
  favoriteColors: [],
  preferredFits: [],
  budgetInr: 5000,
  shoppingCategory: "unisex",
  occasions: [],
  goals: [],
  updatedAt: null,
};

export function loadUserProfile() {
  const data = safeReadLocal(PROFILE_KEY, null);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { ...DEFAULT_USER_PROFILE };
  }
  const merged = { ...DEFAULT_USER_PROFILE, ...data };
  for (const key of [
    "styles",
    "favoriteColors",
    "preferredFits",
    "occasions",
    "goals",
  ]) {
    merged[key] = Array.isArray(merged[key])
      ? merged[key].filter((entry) => typeof entry === "string")
      : [];
  }
  merged.budgetInr =
    typeof merged.budgetInr === "number" && Number.isFinite(merged.budgetInr)
      ? merged.budgetInr
      : DEFAULT_USER_PROFILE.budgetInr;
  merged.onboardingCompleted = Boolean(merged.onboardingCompleted);
  return merged;
}

export function saveUserProfile(profilePatch) {
  const current = loadUserProfile();
  const next = {
    ...current,
    ...profilePatch,
    updatedAt: new Date().toISOString(),
  };
  const res = safeWriteLocal(PROFILE_KEY, next);
  return res.ok ? { ok: true, profile: next } : res;
}

export function loadWardrobeItems() {
  const list = safeReadLocal(WARDROBE_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.category === "string"
  );
}

export function addWardrobeItem(item) {
  const items = loadWardrobeItems();
  const next = [item, ...items];
  const res = safeWriteLocal(WARDROBE_KEY, next);
  return res.ok ? { ok: true, items: next } : res;
}

export function updateWardrobeItem(id, patch) {
  const items = loadWardrobeItems();
  const next = items.map((item) =>
    item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item
  );
  const res = safeWriteLocal(WARDROBE_KEY, next);
  return res.ok ? { ok: true, items: next } : res;
}

export function deleteWardrobeItem(id) {
  const items = loadWardrobeItems();
  const next = items.filter((item) => item.id !== id);
  const res = safeWriteLocal(WARDROBE_KEY, next);
  return res.ok ? { ok: true, items: next } : res;
}

export function loadSavedInspirationIds() {
  const list = safeReadLocal(SAVED_INSPIRATION_KEY, []);
  return Array.isArray(list) ? list.filter((id) => typeof id === "string") : [];
}

export function toggleSavedInspirationId(id) {
  const current = loadSavedInspirationIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [id, ...current];
  const res = safeWriteLocal(SAVED_INSPIRATION_KEY, next);
  return res.ok ? { ok: true, ids: next, saved: !exists } : res;
}

export function loadSavedProductIds() {
  const list = safeReadLocal(SAVED_PRODUCTS_KEY, []);
  return Array.isArray(list) ? list.filter((id) => typeof id === "string") : [];
}

export function toggleSavedProductId(id) {
  const current = loadSavedProductIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [id, ...current];
  const res = safeWriteLocal(SAVED_PRODUCTS_KEY, next);
  return res.ok ? { ok: true, ids: next, saved: !exists } : res;
}

export function loadCollections() {
  const list = safeReadLocal(COLLECTIONS_KEY, []);
  if (!Array.isArray(list)) return [];
  return list
    .filter((c) => c && typeof c.id === "string" && typeof c.name === "string")
    .map((c) => ({
      ...c,
      outfitIds: Array.isArray(c.outfitIds)
        ? c.outfitIds.filter((id) => typeof id === "string")
        : [],
    }));
}

export function createCollection(name) {
  const trimmed = typeof name === "string" ? name.trim().slice(0, 60) : "";
  if (!trimmed) return { ok: false, error: "Collection name cannot be empty." };
  const current = loadCollections();
  const collection = {
    id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmed,
    createdAt: new Date().toISOString(),
    outfitIds: [],
  };
  const next = [collection, ...current];
  const res = safeWriteLocal(COLLECTIONS_KEY, next);
  return res.ok ? { ok: true, collections: next, collection } : res;
}

export function deleteCollection(id) {
  const current = loadCollections();
  const next = current.filter((collection) => collection.id !== id);
  const res = safeWriteLocal(COLLECTIONS_KEY, next);
  return res.ok ? { ok: true, collections: next } : res;
}

export function addLookToCollection(collectionId, outfitId) {
  const current = loadCollections();
  const next = current.map((collection) => {
    if (collection.id !== collectionId) return collection;
    if (collection.outfitIds.includes(outfitId)) return collection;
    return { ...collection, outfitIds: [...collection.outfitIds, outfitId] };
  });
  const res = safeWriteLocal(COLLECTIONS_KEY, next);
  return res.ok ? { ok: true, collections: next } : res;
}

export function removeLookFromCollection(collectionId, outfitId) {
  const current = loadCollections();
  const next = current.map((collection) =>
    collection.id === collectionId
      ? {
          ...collection,
          outfitIds: collection.outfitIds.filter((id) => id !== outfitId),
        }
      : collection
  );
  const res = safeWriteLocal(COLLECTIONS_KEY, next);
  return res.ok ? { ok: true, collections: next } : res;
}

export function loadSavedPlans() {
  const list = safeReadLocal(SAVED_PLANS_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.filter(
    (entry) =>
      entry &&
      typeof entry === "object" &&
      typeof entry.id === "string" &&
      entry.plan &&
      typeof entry.plan === "object"
  );
}

export function savePlannerPlan(plan) {
  const current = loadSavedPlans();
  const record = {
    id: plan?.id || `plan-${Date.now()}`,
    savedAt: new Date().toISOString(),
    plan,
  };
  const next = [record, ...current.filter((entry) => entry.id !== record.id)];
  const res = safeWriteLocal(SAVED_PLANS_KEY, next);
  return res.ok ? { ok: true, plans: next } : res;
}

export function removePlannerPlan(id) {
  const current = loadSavedPlans();
  const next = current.filter((entry) => entry.id !== id);
  const res = safeWriteLocal(SAVED_PLANS_KEY, next);
  return res.ok ? { ok: true, plans: next } : res;
}

export function exportUserData() {
  return {
    exportedAt: new Date().toISOString(),
    profile: loadUserProfile(),
    wardrobe: loadWardrobeItems(),
    savedOutfits: loadSavedOutfits().outfits,
    savedPlans: loadSavedPlans(),
    collections: loadCollections(),
    savedInspirationIds: loadSavedInspirationIds(),
    savedProductIds: loadSavedProductIds(),
    feedback: loadFeedbackEntries(),
  };
}

export function loadFeedbackEntries() {
  const list = safeReadLocal(FEEDBACK_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function submitFeedbackEntry(entry) {
  const current = loadFeedbackEntries();
  const record = {
    id: `fb-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...entry,
  };
  const next = [record, ...current].slice(0, 25);
  const res = safeWriteLocal(FEEDBACK_KEY, next);
  return res.ok ? { ok: true, entries: next } : res;
}

export function clearAllUserData() {
  if (!hasWindow()) return;
  const keys = [
    SAVED_OUTFITS_KEY,
    PROFILE_KEY,
    WARDROBE_KEY,
    SAVED_INSPIRATION_KEY,
    SAVED_PRODUCTS_KEY,
    COLLECTIONS_KEY,
    FEEDBACK_KEY,
    SAVED_PLANS_KEY,
  ];
  for (const key of keys) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }
  try {
    window.sessionStorage.removeItem(SESSION_ANALYSIS_KEY);
    window.sessionStorage.removeItem(SESSION_STYLIST_KEY);
    window.sessionStorage.removeItem(SESSION_SELECTED_KEY);
  } catch {
    // Ignore
  }
}
