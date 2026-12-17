import test from "node:test";
import assert from "node:assert/strict";

import {
  CATEGORIES,
  COLORS,
  DEPARTMENTS,
  MAX_UPLOAD_BYTES,
  PATTERNS,
  STYLES,
} from "../lib/taxonomy.js";
import {
  validateAnalysisResponse,
  validateImagePayload,
  validateStylistResponse,
} from "../lib/validation.js";
import { CATALOGUE, CATALOGUE_ID_SET } from "../lib/catalogue.js";
import { matchProducts } from "../lib/matching.js";

test("validateImagePayload accepts valid JPG/PNG/WEBP under 4 MB", () => {
  const res = validateImagePayload({ mimeType: "image/jpeg", size: 1024 * 500 });
  assert.equal(res.ok, true);
});

test("validateImagePayload rejects unsupported MIME types and oversized files", () => {
  const badType = validateImagePayload({ mimeType: "image/gif", size: 5000 });
  assert.equal(badType.ok, false);

  const tooBig = validateImagePayload({
    mimeType: "image/png",
    size: MAX_UPLOAD_BYTES + 1,
  });
  assert.equal(tooBig.ok, false);
});

test("validateAnalysisResponse handles valid outfits and non-clothing images", () => {
  const valid = validateAnalysisResponse({
    isOutfit: true,
    items: [
      {
        category: "top",
        colors: ["ivory", "white"],
        pattern: "solid",
        styles: ["minimalist", "classic"],
      },
    ],
    aesthetics: ["clean editorial"],
    occasions: ["work", "brunch"],
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.items.length, 1);

  const nonOutfit = validateAnalysisResponse({
    isOutfit: false,
    items: [],
    aesthetics: [],
    occasions: [],
  });
  assert.equal(nonOutfit.ok, true);
  assert.equal(nonOutfit.data.isOutfit, false);
});

test("validateAnalysisResponse rejects invalid taxonomy or empty outfit items", () => {
  const badCategory = validateAnalysisResponse({
    isOutfit: true,
    items: [
      {
        category: "spaceship",
        colors: ["black"],
        pattern: "solid",
        styles: ["casual"],
      },
    ],
    aesthetics: [],
    occasions: [],
  });
  assert.equal(badCategory.ok, false);

  const emptyItems = validateAnalysisResponse({
    isOutfit: true,
    items: [],
    aesthetics: [],
    occasions: [],
  });
  assert.equal(emptyItems.ok, false);
});

test("validateStylistResponse discards unknown product IDs", () => {
  const res = validateStylistResponse(
    {
      colorAdvice: "Pair warm ivory with deep espresso.",
      combinations: [
        {
          title: "Editorial Neutral",
          description: "Relaxed ivory shirt with tailored trousers.",
          itemIds: ["sp-w-01", "unknown-id-999"],
          stylingTip: "Half-tuck the shirt.",
        },
        {
          title: "Invalid Combo",
          description: "Only unknown IDs.",
          itemIds: ["fake-1", "fake-2"],
          stylingTip: "Should be dropped.",
        },
      ],
      budgetAlternatives: [
        {
          originalItemId: "sp-w-04",
          alternativeId: "sp-u-01",
          reason: "Lower-cost minimalist staple.",
        },
        {
          originalItemId: "sp-w-04",
          alternativeId: "fake-alt",
          reason: "Should be dropped.",
        },
      ],
    },
    CATALOGUE_ID_SET
  );

  assert.equal(res.ok, true);
  assert.equal(res.data.combinations.length, 1);
  assert.deepEqual(res.data.combinations[0].itemIds, ["sp-w-01"]);
  assert.equal(res.data.budgetAlternatives.length, 1);
  assert.equal(res.data.budgetAlternatives[0].alternativeId, "sp-u-01");
});

test("matchProducts scores deterministically and filters by department and budget", () => {
  const analysis = {
    isOutfit: true,
    items: [
      {
        category: "top",
        colors: ["ivory", "white"],
        pattern: "solid",
        styles: ["minimalist", "smart-casual"],
      },
    ],
  };

  const womenUnder3000 = matchProducts(analysis, CATALOGUE, {
    department: "women",
    maxBudget: 3000,
  });

  assert.ok(womenUnder3000.length > 0);
  for (const entry of womenUnder3000) {
    assert.equal(entry.product.department, "women");
    assert.ok(entry.product.priceInr <= 3000);
  }
  assert.equal(womenUnder3000[0].product.id, "sp-w-01");

  const impossibleBudget = matchProducts(analysis, CATALOGUE, {
    department: "all",
    maxBudget: 100,
  });
  assert.equal(impossibleBudget.length, 0);
});

test("matchProducts supports category filtering and price sorting", () => {
  const analysis = {
    isOutfit: true,
    items: [
      {
        category: "top",
        colors: ["ivory", "black", "brown"],
        pattern: "solid",
        styles: ["minimalist", "classic"],
      },
    ],
  };

  const footwearOnly = matchProducts(analysis, CATALOGUE, {
    category: "footwear",
    sortBy: "price-asc",
  });
  assert.ok(footwearOnly.length > 0);
  for (let i = 0; i < footwearOnly.length; i += 1) {
    assert.equal(footwearOnly[i].product.category, "footwear");
    if (i > 0) {
      assert.ok(footwearOnly[i].product.priceInr >= footwearOnly[i - 1].product.priceInr);
    }
  }

  const priceDesc = matchProducts(analysis, CATALOGUE, {
    sortBy: "price-desc",
  });
  assert.ok(priceDesc.length > 1);
  for (let i = 1; i < priceDesc.length; i += 1) {
    assert.ok(priceDesc[i].product.priceInr <= priceDesc[i - 1].product.priceInr);
  }
});

test("CATALOGUE items all conform to shared taxonomy", () => {
  assert.ok(CATALOGUE.length >= 35);
  for (const item of CATALOGUE) {
    assert.ok(DEPARTMENTS.includes(item.department), `Invalid dept on ${item.id}`);
    assert.ok(CATEGORIES.includes(item.category), `Invalid category on ${item.id}`);
    assert.ok(PATTERNS.includes(item.pattern), `Invalid pattern on ${item.id}`);
    assert.ok(item.colors.length > 0 && item.colors.every((c) => COLORS.includes(c)));
    assert.ok(item.styles.length > 0 && item.styles.every((s) => STYLES.includes(s)));
    assert.ok(Number.isInteger(item.priceInr) && item.priceInr > 0);
  }
});
