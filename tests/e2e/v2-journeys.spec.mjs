import { test, expect } from "@playwright/test";

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

function attachConsoleGuards(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    } else if (
      msg.type() === "warning" &&
      /hydration|did not match/i.test(msg.text())
    ) {
      consoleErrors.push(`Hydration warning: ${msg.text()}`);
    }
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("response", (res) => {
    const url = res.url();
    if (url.startsWith("http://127.0.0.1:3100") && res.status() >= 400) {
      failedRequests.push(`${res.status()} ${url}`);
    }
  });

  return { consoleErrors, pageErrors, failedRequests };
}

test.describe("StylePulse V2 journeys", () => {
  test("responsive layouts for all V2 routes with no overflow or console errors", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors, failedRequests } = attachConsoleGuards(page);
    const viewports = [
      { name: "mobile-360", width: 360, height: 800 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "desktop-1280", width: 1280, height: 800 },
    ];
    const routes = ["/onboarding", "/wardrobe", "/planner", "/discover", "/profile"];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of routes) {
        await page.goto(route, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.name}`).toBe(false);
        if (vp.width === 1280) {
          await page.screenshot({
            path: `test-results/v2-${route.replace("/", "")}-desktop.png`,
            fullPage: true,
          });
        }
        if (vp.width === 360) {
          await page.screenshot({
            path: `test-results/v2-${route.replace("/", "")}-mobile.png`,
            fullPage: true,
          });
        }
      }
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("onboarding personalises home, profile edits persist, export and clear local data work", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors, failedRequests } = attachConsoleGuards(page);

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByText("Make StylePulse yours in two minutes.")).toBeVisible();
    await page.getByRole("link", { name: /Start style onboarding/i }).first().click();
    await page.waitForURL("**/onboarding");

    // Step 1: basics
    await page.locator("#onboarding-name").fill("Ananya");
    await page.locator("#onboarding-city").fill("Mumbai");
    await page.getByRole("button", { name: /^Continue$/ }).click();

    // Step 2: style identity & shopping preference
    await page.getByRole("button", { name: "minimalist" }).click();
    await page.getByRole("button", { name: "smart casual" }).click();
    await page.getByRole("button", { name: "women", exact: true }).click();
    await expect(page.getByText("Step 2 of 5")).toBeVisible();
    await page.getByRole("button", { name: /^Continue$/ }).click();

    // Step 3: palette & fit
    await page.getByRole("button", { name: "ivory" }).click();
    await page.getByRole("button", { name: "navy" }).click();
    await page.getByRole("button", { name: "tailored" }).click();
    await page.getByRole("button", { name: /^Continue$/ }).click();

    // Step 4: budget & occasions
    await page.locator("#onboarding-budget").fill("9000");
    await page.getByRole("button", { name: "work" }).click();
    await page.getByRole("button", { name: /^Continue$/ }).click();

    // Step 5: goals
    await page.getByRole("button", { name: "build a capsule wardrobe" }).click();
    await page.getByRole("button", { name: /Complete profile/i }).click();

    await expect(page.getByText("Your style space is open.")).toBeVisible();
    const storedProfile = await page.evaluate(() =>
      JSON.parse(window.localStorage.getItem("stylepulse_user_profile_v2"))
    );
    expect(storedProfile.onboardingCompleted).toBe(true);
    expect(storedProfile.budgetInr).toBe(9000);
    expect(storedProfile.styles).toContain("minimalist");

    // Home personalisation reflects the saved profile after hard refresh
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByText("Welcome back, Ananya")).toBeVisible();
    await expect(page.getByText("Budget ₹9,000")).toBeVisible();
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByText("Welcome back, Ananya")).toBeVisible();

    // Profile editing persists across refresh
    await page.goto("/profile", { waitUntil: "networkidle" });
    await expect(page.locator("#profile-name")).toHaveValue("Ananya");
    await expect(page.locator("#profile-city")).toHaveValue("Mumbai");
    await expect(page.locator("#profile-budget")).toHaveValue("9000");
    await page.locator("#profile-name").fill("Ananya Rao");
    await page.getByRole("button", { name: /^Save profile$/ }).click();
    await expect(page.getByText("Profile updated.")).toBeVisible();
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("#profile-name")).toHaveValue("Ananya Rao");

    // Export local data
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Download my data/i }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^stylepulse-data-\d{4}-\d{2}-\d{2}\.json$/);
    await expect(page.getByText("Your local StylePulse data export was downloaded.")).toBeVisible();

    // Clear all local data requires confirmation
    await page.getByRole("button", { name: /Clear all local data/i }).click();
    await expect(page.getByText(/This cannot be undone/i)).toBeVisible();
    await page.getByRole("button", { name: /Confirm clear everything/i }).click();
    await expect(
      page.getByText("All local StylePulse data cleared from this browser.")
    ).toBeVisible();
    const clearedProfile = await page.evaluate(() =>
      window.localStorage.getItem("stylepulse_user_profile_v2")
    );
    expect(clearedProfile).toBeNull();

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByText("Make StylePulse yours in two minutes.")).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("wardrobe with AI garment detection feeds the planner and saved plans persist in Lookbook", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors, failedRequests } = attachConsoleGuards(page);

    await page.route("**/api/wardrobe/detect", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          name: "Tan Leather Loafers",
          category: "footwear",
          color: "brown",
          season: "all-season",
          clothingType: "loafers",
        }),
      });
    });

    await page.goto("/wardrobe", { waitUntil: "networkidle" });
    await expect(page.getByText("Your digital wardrobe is waiting.")).toBeVisible();

    // Manual piece 1
    await page.locator("#wardrobe-name").fill("Ivory Linen Shirt");
    await page.locator("#wardrobe-category").selectOption("shirts");
    await page.locator("#wardrobe-season").selectOption("summer");
    await page.locator("#wardrobe-color").selectOption("ivory");
    await page.locator("#wardrobe-type").fill("button-down shirt");
    await page.getByRole("button", { name: /Save to wardrobe/i }).click();
    await expect(page.getByText("Added to your wardrobe.")).toBeVisible();

    // Manual piece 2
    await page.locator("#wardrobe-name").fill("Navy Trousers");
    await page.locator("#wardrobe-category").selectOption("trousers");
    await page.locator("#wardrobe-season").selectOption("all-season");
    await page.locator("#wardrobe-color").selectOption("navy");
    await page.getByRole("button", { name: /Save to wardrobe/i }).click();
    await expect(page.getByRole("heading", { name: "Navy Trousers" })).toBeVisible();

    // AI detection piece 3
    await page.locator('input[type="file"]').setInputFiles({
      name: "loafers.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await expect(page.getByRole("button", { name: /Identify with AI/i })).toBeEnabled();
    await page.getByRole("button", { name: /Identify with AI/i }).click();
    await expect(
      page.getByText("AI identified this piece — review the details and save it to your wardrobe.")
    ).toBeVisible();
    await expect(page.locator("#wardrobe-name")).toHaveValue("Tan Leather Loafers");
    await expect(page.locator("#wardrobe-category")).toHaveValue("footwear");
    await expect(page.locator("#wardrobe-color")).toHaveValue("brown");
    await expect(page.locator("#wardrobe-season")).toHaveValue("all-season");
    await page.getByRole("button", { name: /Save to wardrobe/i }).click();
    await expect(page.getByRole("heading", { name: "Tan Leather Loafers" })).toBeVisible();

    // Search + persistence after refresh
    await page.locator("#wardrobe-search").fill("loafers");
    await expect(page.getByText("Showing 1 of 3 pieces")).toBeVisible();
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByText("Showing 3 of 3 pieces")).toBeVisible();

    // Edit piece 2
    await page.getByRole("button", { name: "Edit Navy Trousers" }).click();
    await page.locator("#wardrobe-name").fill("Tailored Navy Trousers");
    await page.getByRole("button", { name: /Update piece/i }).click();
    await expect(page.getByText("Piece updated in your wardrobe.")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Tailored Navy Trousers" })
    ).toBeVisible();

    // Remove piece 3
    await page.getByRole("button", { name: "Remove Tan Leather Loafers" }).click();
    await expect(page.getByText("Piece removed from your wardrobe.")).toBeVisible();
    await expect(page.getByText("Showing 2 of 2 pieces")).toBeVisible();

    // Planner prioritises owned pieces and labels demo suggestions
    await page.goto("/planner", { waitUntil: "networkidle" });
    await page.locator("#planner-occasion").selectOption("work");
    await page.locator("#planner-weather").selectOption("warm & sunny");
    await page.locator("#planner-style").selectOption("minimalist");
    await page.locator("#planner-color").selectOption("ivory");
    await page.locator("#planner-budget").fill("5000");
    await page.getByRole("button", { name: /Generate outfit plan/i }).click();

    await expect(page.getByText(/YOUR OUTFIT PLAN/i)).toBeVisible();
    await expect(page.getByText("Ivory Linen Shirt", { exact: true })).toBeVisible();
    await expect(page.getByText("Tailored Navy Trousers", { exact: true })).toBeVisible();
    await expect(page.getByText("From your wardrobe").first()).toBeVisible();
    await expect(page.getByText("Demo Catalogue suggestion").first()).toBeVisible();
    await expect(page.getByText("2 owned", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: /^Save plan$/ }).click();
    await expect(page.getByText("Plan saved to your Lookbook.")).toBeVisible();
    await expect(page.getByRole("button", { name: /Saved to Lookbook/i })).toBeVisible();

    // Saved plan persists in Lookbook after refresh
    await page.goto("/saved", { waitUntil: "networkidle" });
    await page.getByRole("tab", { name: /Saved plans/i }).click();
    await expect(page.getByText("Ivory Linen Shirt", { exact: true })).toBeVisible();
    await expect(page.getByText("Tailored Navy Trousers", { exact: true })).toBeVisible();
    await page.reload({ waitUntil: "networkidle" });
    await page.getByRole("tab", { name: /Saved plans/i }).click();
    await expect(page.getByText("Ivory Linen Shirt", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: /Remove saved plan/i }).click();
    await expect(page.getByText("No saved plans yet")).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("Discover looks, saved pieces and Lookbook collections work end to end", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors, failedRequests } = attachConsoleGuards(page);

    await page.goto("/discover", { waitUntil: "networkidle" });
    await expect(page.getByText("Showing 6 of 6 editorial looks")).toBeVisible();

    // Filter and open a look, save inspiration, analyse it
    await page.locator("#discover-look-search").fill("Monsoon");
    await expect(page.getByText("Showing 1 of 6 editorial looks")).toBeVisible();
    await page.getByRole("button", { name: /^View look$/ }).click();
    const detail = page.locator('section[aria-label="Look detail: Monsoon Linen & Indigo"]');
    await expect(detail).toBeVisible();
    await detail.getByRole("button", { name: /Save look/i }).click();
    await expect(detail.getByRole("button", { name: /Saved in Lookbook/i })).toBeVisible();

    // Save a matching demo piece from the look detail
    const savePieceButton = detail.getByRole("button", { name: /Save piece/i }).first();
    await savePieceButton.click();
    await expect(detail.getByRole("button", { name: /Saved/i }).first()).toBeVisible();

    // Analyze the editorial look -> results -> save outfit
    await detail.getByRole("button", { name: /Analyze this look/i }).click();
    await page.waitForURL("**/results");
    await expect(page.getByText("Detected Pieces & Palette")).toBeVisible();
    await expect(page.getByText(/relaxed editorial/i).first()).toBeVisible();
    await page.getByRole("button", { name: /^Save Outfit/i }).click();
    await expect(page.getByText("Saved to your outfits.")).toBeVisible();

    // Demo Catalogue tab in Discover
    await page.goto("/discover", { waitUntil: "networkidle" });
    await page.getByRole("tab", { name: /Demo Catalogue/i }).click();
    await page.locator("#discover-product-search").fill("linen");
    await expect(page.getByText(/Showing \d+ of \d+ Demo Catalogue pieces/)).toBeVisible();
    await page.getByRole("button", { name: /Save piece/i }).first().click();
    await expect(page.getByRole("button", { name: /^Saved$/i }).first()).toBeVisible();

    // Lookbook: saved analysed look appears in the Looks tab
    await page.goto("/saved", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: /relaxed editorial/i })
    ).toBeVisible();
    await page.getByRole("tab", { name: /Inspiration/i }).click();
    await expect(page.getByRole("heading", { name: "Monsoon Linen & Indigo" })).toBeVisible();
    await page.getByRole("button", { name: /^Remove$/ }).click();
    await expect(page.getByText("No saved inspiration yet")).toBeVisible();

    // Lookbook: Demo pieces tab
    await page.getByRole("tab", { name: /Demo pieces/i }).click();
    await expect(page.getByText("Demo Catalogue").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /^Remove$/ })).toHaveCount(2);
    await page.getByRole("button", { name: /^Remove$/ }).first().click();
    await expect(page.getByRole("button", { name: /^Remove$/ })).toHaveCount(1);
    await page.getByRole("button", { name: /^Remove$/ }).first().click();
    await expect(page.getByText("No saved demo pieces yet")).toBeVisible();

    // Lookbook: collections
    await page.getByRole("tab", { name: /Collections/i }).click();
    await expect(page.getByText("No collections yet")).toBeVisible();
    await page.locator("#collection-name").fill("Work capsule");
    await page.getByRole("button", { name: /Create collection/i }).click();
    await expect(page.getByText("Collection “Work capsule” created.")).toBeVisible();
    await page.getByRole("tab", { name: /^Looks/i }).click();
    const collectionSelect = page.locator('select[id^="look-collection-"]').first();
    const collectionValue = await collectionSelect.locator("option").nth(1).getAttribute("value");
    await collectionSelect.selectOption(collectionValue);
    await expect(page.getByText("Added look to “Work capsule”.")).toBeVisible();
    await page.getByRole("tab", { name: /Collections/i }).click();
    await expect(page.getByText("1 saved look")).toBeVisible();
    await page.getByRole("button", { name: "Delete collection Work capsule" }).click();
    await expect(page.getByText("Collection deleted.")).toBeVisible();
    await expect(page.getByText("No collections yet")).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });
});
