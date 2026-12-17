import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const MOCK_ANALYSIS = {
  isOutfit: true,
  items: [
    {
      category: "top",
      colors: ["ivory", "white"],
      pattern: "solid",
      styles: ["minimalist", "smart-casual"],
    },
    {
      category: "bottom",
      colors: ["navy"],
      pattern: "solid",
      styles: ["classic", "smart-casual"],
    },
    {
      category: "footwear",
      colors: ["brown"],
      pattern: "solid",
      styles: ["classic"],
    },
  ],
  aesthetics: ["editorial neutral", "smart casual"],
  occasions: ["work", "brunch"],
};

const MOCK_STYLIST = {
  combinations: [
    {
      title: "Atelier Ivory & Navy",
      description:
        "Pairs an ivory raw-silk shirt with tailored navy chinos for effortless polish.",
      itemIds: ["sp-w-01", "sp-m-02"],
      stylingTip: "Leave the top button undone and add tan loafers.",
    },
    {
      title: "Minimalist Weekend",
      description:
        "Combines a breathable oatmeal linen shirt with dark-navy tailoring.",
      itemIds: ["sp-m-01", "sp-m-02"],
      stylingTip: "Roll sleeves to mid-forearm.",
    },
  ],
  colorAdvice:
    "Warm ivory and oatmeal soften deep navy while brown leather grounds the palette.",
  budgetAlternatives: [
    {
      originalItemId: "sp-w-01",
      alternativeId: "sp-m-01",
      reason: "Saves ₹400 while keeping the warm neutral linen aesthetic.",
    },
  ],
};

// 1x1 PNG, 1x1 WEBP, and minimal JPEG bytes
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);
const TINY_WEBP = Buffer.from(
  "UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=",
  "base64"
);
const TINY_JPG = Buffer.from(
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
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

test.describe("StylePulse E2E QA", () => {
  test("responsive layouts (360px, 390px, 768px, 1280px) & internal links", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors, failedRequests } = attachConsoleGuards(page);
    const viewports = [
      { name: "mobile-360", width: 360, height: 800 },
      { name: "mobile-390", width: 390, height: 844 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "desktop-1280", width: 1280, height: 800 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ["/", "/results", "/stylist", "/saved"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.name}`).toBe(false);

        if (route === "/" && (vp.width === 360 || vp.width === 1280)) {
          await page.screenshot({
            path: `test-results/home-${vp.name}.png`,
            fullPage: true,
          });
        }
      }
    }

    // Verify all internal nav/footer links resolve with < 400
    await page.goto("/", { waitUntil: "networkidle" });
    const hrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href^="/"]')).map((a) =>
        a.getAttribute("href")
      )
    );
    for (const href of new Set(hrefs)) {
      if (!href || href.startsWith("/#")) continue;
      const res = await page.request.get(href);
      expect(res.status(), `Broken internal link ${href}`).toBeLessThan(400);
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("upload validation (wrong type, >10 MB) and JPG/PNG/WEBP previews", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = attachConsoleGuards(page);
    await page.goto("/", { waitUntil: "networkidle" });

    const fileInput = page.locator('input[type="file"]');

    // 1. Wrong file type
    await fileInput.setInputFiles({
      name: "notes.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("not an image"),
    });
    const alertBox = page.locator('[role="alert"]:not(#__next-route-announcer__)');
    await expect(alertBox).toContainText("Unsupported file type");

    // 2. Oversized (>10 MB)
    const bigBuffer = Buffer.alloc(10.5 * 1024 * 1024, 0xff);
    bigBuffer[0] = 0xff;
    bigBuffer[1] = 0xd8;
    await fileInput.setInputFiles({
      name: "huge.jpg",
      mimeType: "image/jpeg",
      buffer: bigBuffer,
    });
    await expect(alertBox).toContainText("larger than 10 MB");

    // 3. Valid PNG, WEBP, JPG previews
    for (const sample of [
      { name: "look.png", mimeType: "image/png", buffer: TINY_PNG },
      { name: "look.webp", mimeType: "image/webp", buffer: TINY_WEBP },
      { name: "look.jpg", mimeType: "image/jpeg", buffer: TINY_JPG },
    ]) {
      await fileInput.setInputFiles(sample);
      await expect(page.getByAltText("Selected outfit preview")).toBeVisible();
      await expect(page.getByText(/Upload size:/)).toBeVisible();
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("complete E2E workflow with mocked Gemini: upload -> results -> filters/sort -> stylist -> save -> refresh -> remove", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors, failedRequests } = attachConsoleGuards(page);

    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_ANALYSIS),
      });
    });

    await page.route("**/api/stylist", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_STYLIST),
      });
    });

    // Empty states first
    await page.goto("/results", { waitUntil: "networkidle" });
    await expect(page.getByText("No outfit analyzed yet")).toBeVisible();
    await page.goto("/stylist", { waitUntil: "networkidle" });
    await expect(page.getByText("Upload an outfit for styling")).toBeVisible();

    // 1. Upload & Analyze on /
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator('input[type="file"]').setInputFiles({
      name: "outfit.png",
      mimeType: "image/png",
      buffer: TINY_PNG,
    });
    await expect(page.getByAltText("Selected outfit preview")).toBeVisible();
    await page.getByRole("button", { name: /Analyze my outfit/i }).click();

    // 2. Results page
    await page.waitForURL("**/results");
    await expect(page.getByText("Detected Pieces & Palette")).toBeVisible();
    await expect(page.getByText("Demo Catalogue").first()).toBeVisible();

    // Verify sessionStorage persisted
    const storedSession = await page.evaluate(() =>
      window.sessionStorage.getItem("stylepulse_current_session")
    );
    expect(storedSession).toBeTruthy();

    await page.screenshot({ path: "test-results/results-desktop.png", fullPage: true });

    // 3. Filters & sorting on /results
    await page.locator("#department-filter").selectOption("women");
    await page.locator("#category-filter").selectOption("top");
    await page.locator("#budget-filter").fill("3000");
    await expect(page.getByText("Ivory Raw-Silk Boxy Shirt")).toBeVisible();

    // No-results + Reset filters
    await page.locator("#budget-filter").fill("100");
    await expect(page.getByText("No matching demo pieces found")).toBeVisible();
    await page.getByRole("button", { name: /Reset filters/i }).click();

    // Sort: Price Low to High & High to Low
    await page.locator("#sort-filter").selectOption("price-asc");
    await page.locator("#sort-filter").selectOption("price-desc");
    await page.locator("#sort-filter").selectOption("match");

    // 4. Select 2 products and verify persistence after hard refresh
    const selectButtons = page.getByRole("button", { name: "Save to look" });
    await selectButtons.nth(0).click();
    await selectButtons.nth(1).click();
    await expect(page.getByRole("button", { name: /Save Outfit \(2\)/ })).toBeVisible();

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /Save Outfit \(2\)/ })).toBeVisible();

    // 5. Navigate to AI Stylist & generate advice
    await page.getByRole("link", { name: /Ask AI Stylist/i }).click();
    await page.waitForURL("**/stylist");
    await page.locator("#stylist-occasion").selectOption("work");
    await page.locator("#stylist-budget").fill("8000");
    await page.locator("#stylist-note").fill("breathable linen");
    await page.getByRole("button", { name: /Generate Styling Plan/i }).click();

    await expect(page.getByText("Atelier Ivory & Navy")).toBeVisible();
    await expect(page.getByText("Budget-Friendly Alternatives")).toBeVisible();
    await page.screenshot({ path: "test-results/stylist-desktop.png", fullPage: true });

    // Save outfit & advice
    await page.getByRole("button", { name: /Save Outfit & Advice/i }).click();
    await expect(page.getByText("Saved outfit & advice.")).toBeVisible();

    // 6. Saved Outfits: verify, refresh, remove
    await page.goto("/saved", { waitUntil: "networkidle" });
    await expect(page.getByText(/Selected Demo Pieces \(2\)/)).toBeVisible();
    await expect(page.getByText(/Warm ivory and oatmeal/)).toBeVisible();
    await page.screenshot({ path: "test-results/saved-desktop.png", fullPage: true });

    // Refresh /saved to verify localStorage persistence
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByText(/Selected Demo Pieces \(2\)/)).toBeVisible();

    // Remove saved outfit
    await page.getByRole("button", { name: /Remove saved outfit/i }).click();
    await expect(page.getByText("No saved outfits yet")).toBeVisible();

    // Corrupt localStorage recovery
    await page.evaluate(() =>
      window.localStorage.setItem("stylepulse_saved_outfits", "{corrupt-json")
    );
    await page.reload({ waitUntil: "networkidle" });
    await expect(
      page.getByText(/Some corrupted saved-outfit data in browser storage was ignored/)
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });
});
