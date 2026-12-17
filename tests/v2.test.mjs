import test from "node:test";
import assert from "node:assert/strict";

import { validateAnalysisResponse, validateWardrobeDetectResponse } from "../lib/validation.js";
import { generateWardrobeOutfit } from "../lib/planner.js";
import { INSPIRATION_LOOKS } from "../lib/inspiration.js";
import { DemoCatalogueProvider } from "../lib/productProvider.js";
import { CATALOGUE } from "../lib/catalogue.js";

function createLocalStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

if (typeof globalThis.window === "undefined") {
  const localStorage = createLocalStorage();
  const sessionStorage = createLocalStorage();
  globalThis.window = { localStorage, sessionStorage };
}

const storage = await import("../lib/storage.js");

test("validateWardrobeDetectResponse accepts valid output and safely defaults enums", () => {
  const valid = validateWardrobeDetectResponse({
    name: "Ivory Linen Shirt",
    category: "shirts",
    color: "ivory",
    season: "summer",
    clothingType: "button-down shirt",
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.category, "shirts");
  assert.equal(valid.data.color, "ivory");

  const fallback = validateWardrobeDetectResponse({
    name: "Mystery Piece",
    category: "unknown",
    color: "neon",
    season: "eternal",
  });
  assert.equal(fallback.ok, true);
  assert.equal(fallback.data.category, "tops");
  assert.equal(fallback.data.color, "black");
  assert.equal(fallback.data.season, "all-season");

  const missingName = validateWardrobeDetectResponse({ category: "tops" });
  assert.equal(missingName.ok, false);
});

test("generateWardrobeOutfit prioritises owned wardrobe items and labels demo suggestions", () => {
  const wardrobe = [
    {
      id: "wd-1",
      name: "White Oxford Shirt",
      category: "shirts",
      color: "white",
      season: "summer",
    },
    {
      id: "wd-2",
      name: "Navy Trousers",
      category: "trousers",
      color: "navy",
      season: "all-season",
    },
  ];

  const plan = generateWardrobeOutfit({
    wardrobe,
    occasion: "work",
    weather: "warm & sunny",
    style: "minimalist",
    preferredColor: "white",
    budget: 5000,
    mode: "wardrobe-plus-shopping",
  });

  assert.equal(plan.slots.top.source, "wardrobe");
  assert.equal(plan.slots.top.id, "wd-1");
  assert.equal(plan.slots.bottom.source, "wardrobe");
  assert.equal(plan.slots.bottom.id, "wd-2");
  assert.equal(plan.ownedCount, 2);
  assert.ok(plan.suggestedCount >= 1);
  if (plan.slots.footwear) {
    assert.equal(plan.slots.footwear.source, "suggested");
    assert.ok(plan.slots.footwear.priceInr <= 5000);
  }
  assert.match(plan.explanation, /from your digital wardrobe/i);
});

test("generateWardrobeOutfit supports wardrobe-only mode, exclusions and tight budgets", () => {
  const wardrobe = [
    { id: "wd-1", name: "Shirt", category: "shirts", color: "white", season: "summer" },
  ];

  const only = generateWardrobeOutfit({
    wardrobe,
    mode: "wardrobe-only",
  });
  assert.equal(only.slots.top.id, "wd-1");
  assert.equal(only.slots.footwear, undefined);
  assert.ok(only.missingSlots.includes("bottom"));
  assert.ok(only.missingSlots.includes("footwear"));

  const excluded = generateWardrobeOutfit({
    wardrobe,
    mode: "wardrobe-plus-shopping",
    budget: 5000,
    excludeIds: ["wd-1"],
  });
  assert.equal(excluded.ownedCount, 0);
  assert.notEqual(excluded.slots.top?.id, "wd-1");

  const tight = generateWardrobeOutfit({
    wardrobe: [],
    mode: "wardrobe-plus-shopping",
    budget: 100,
  });
  assert.equal(tight.suggestedCount, 0);
  assert.equal(tight.missingSlots.length, 4);
});

test("INSPIRATION_LOOKS have unique IDs, palettes and valid analysis seeds", () => {
  const ids = new Set();
  for (const look of INSPIRATION_LOOKS) {
    assert.ok(!ids.has(look.id), `Duplicate look id ${look.id}`);
    ids.add(look.id);
    assert.ok(look.title.length > 3);
    assert.ok(Array.isArray(look.paletteHex) && look.paletteHex.length >= 2);
    assert.ok(look.items.length >= 2);
    const validated = validateAnalysisResponse(look.analysisSeed);
    assert.equal(validated.ok, true, `Invalid seed for ${look.id}`);
    assert.equal(validated.data.isOutfit, true);
  }
});

test("DemoCatalogueProvider exposes clearly labelled demo inventory and filtering", () => {
  assert.equal(DemoCatalogueProvider.isLiveRetailer, false);
  assert.match(DemoCatalogueProvider.label, /Demo Catalogue/i);
  assert.equal(DemoCatalogueProvider.listAll().length, CATALOGUE.length);

  const womenTops = DemoCatalogueProvider.search({
    category: "top",
    department: "women",
    maxPrice: 3000,
  });
  assert.ok(womenTops.length > 0);
  for (const item of womenTops) {
    assert.equal(item.category, "top");
    assert.equal(item.department, "women");
    assert.ok(item.priceInr <= 3000);
  }

  const asc = DemoCatalogueProvider.search({ sortBy: "price-asc" });
  for (let i = 1; i < asc.length; i += 1) {
    assert.ok(asc[i].priceInr >= asc[i - 1].priceInr);
  }

  const search = DemoCatalogueProvider.search({ query: "linen" });
  assert.ok(search.length > 0);
  assert.ok(search.every((item) => `${item.name} ${item.description}`.toLowerCase().includes("linen")));
  assert.equal(DemoCatalogueProvider.getById("does-not-exist"), null);
});

test("V2 local storage persists profile, wardrobe, collections, plans and clears cleanly", () => {
  storage.clearAllUserData();

  const defaults = storage.loadUserProfile();
  assert.equal(defaults.onboardingCompleted, false);
  assert.equal(defaults.budgetInr, 5000);

  const savedProfile = storage.saveUserProfile({
    name: "Ananya",
    city: "Mumbai",
    styles: ["minimalist", "smart casual"],
    favoriteColors: ["ivory", "navy"],
    preferredFits: ["tailored"],
    budgetInr: 9000,
    shoppingCategory: "women",
    occasions: ["work"],
    goals: ["build a capsule wardrobe"],
    onboardingCompleted: true,
  });
  assert.equal(savedProfile.ok, true);
  const loadedProfile = storage.loadUserProfile();
  assert.equal(loadedProfile.name, "Ananya");
  assert.equal(loadedProfile.onboardingCompleted, true);
  assert.deepEqual(loadedProfile.styles, ["minimalist", "smart casual"]);

  const added = storage.addWardrobeItem({
    id: "wd-test-1",
    name: "Ivory Shirt",
    category: "shirts",
    color: "ivory",
    season: "summer",
  });
  assert.equal(added.ok, true);
  assert.equal(storage.loadWardrobeItems().length, 1);

  const updated = storage.updateWardrobeItem("wd-test-1", { name: "Ivory Linen Shirt" });
  assert.equal(updated.ok, true);
  assert.equal(storage.loadWardrobeItems()[0].name, "Ivory Linen Shirt");

  const created = storage.createCollection("Work capsule");
  assert.equal(created.ok, true);
  const collectionId = created.collection.id;
  const addedToCollection = storage.addLookToCollection(collectionId, "look-1");
  assert.equal(addedToCollection.ok, true);
  assert.deepEqual(storage.loadCollections()[0].outfitIds, ["look-1"]);
  const removedFromCollection = storage.removeLookFromCollection(collectionId, "look-1");
  assert.equal(removedFromCollection.ok, true);
  assert.deepEqual(storage.loadCollections()[0].outfitIds, []);
  assert.equal(storage.deleteCollection(collectionId).ok, true);
  assert.equal(storage.loadCollections().length, 0);

  const planSaved = storage.savePlannerPlan({
    id: "plan-test-1",
    occasion: "work",
    weather: "warm & sunny",
    slots: {},
  });
  assert.equal(planSaved.ok, true);
  assert.equal(storage.loadSavedPlans().length, 1);
  assert.equal(storage.removePlannerPlan("plan-test-1").ok, true);
  assert.equal(storage.loadSavedPlans().length, 0);

  const toggledLook = storage.toggleSavedInspirationId("insp-01");
  assert.equal(toggledLook.ok, true);
  assert.deepEqual(storage.loadSavedInspirationIds(), ["insp-01"]);
  const toggledProduct = storage.toggleSavedProductId("sp-w-01");
  assert.equal(toggledProduct.ok, true);
  assert.deepEqual(storage.loadSavedProductIds(), ["sp-w-01"]);

  const exported = storage.exportUserData();
  assert.equal(exported.profile.name, "Ananya");
  assert.equal(exported.wardrobe.length, 1);
  assert.equal(exported.savedInspirationIds[0], "insp-01");

  assert.equal(storage.deleteWardrobeItem("wd-test-1").ok, true);
  assert.equal(storage.loadWardrobeItems().length, 0);

  storage.clearAllUserData();
  assert.equal(storage.loadUserProfile().onboardingCompleted, false);
  assert.equal(storage.loadWardrobeItems().length, 0);
  assert.equal(storage.loadSavedInspirationIds().length, 0);
  assert.equal(storage.loadCollections().length, 0);
});
