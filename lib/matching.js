/**
 * Deterministic product matching on category, color, style, and pattern,
 * with department, category, and INR budget filtering and sorting.
 */
export function matchProducts(analysis, catalogue, filters = {}) {
  const {
    department = "all",
    category = "all",
    maxBudget = null,
    sortBy = "match",
  } = filters;

  const detectedItems = Array.isArray(analysis?.items) ? analysis.items : [];
  const detectedCategories = new Set(detectedItems.map((i) => i.category));
  const detectedColors = new Set(detectedItems.flatMap((i) => i.colors || []));
  const detectedStyles = new Set(detectedItems.flatMap((i) => i.styles || []));
  const detectedPatterns = new Set(detectedItems.map((i) => i.pattern).filter(Boolean));

  const matches = [];

  for (const product of catalogue) {
    if (department !== "all" && product.department !== department) {
      continue;
    }

    if (category !== "all" && product.category !== category) {
      continue;
    }

    if (
      typeof maxBudget === "number" &&
      Number.isFinite(maxBudget) &&
      maxBudget > 0 &&
      product.priceInr > maxBudget
    ) {
      continue;
    }

    let score = 0;
    const reasons = [];

    if (detectedCategories.has(product.category)) {
      score += 5;
      reasons.push(`Pairs as ${product.category}`);
    }

    const matchingColors = product.colors.filter((c) => detectedColors.has(c));
    if (matchingColors.length > 0) {
      score += matchingColors.length * 3;
      reasons.push(`Echoes ${matchingColors.join(" & ")}`);
    }

    const matchingStyles = product.styles.filter((s) => detectedStyles.has(s));
    if (matchingStyles.length > 0) {
      score += matchingStyles.length * 2;
      reasons.push(`${matchingStyles[0]} mood`);
    }

    if (detectedPatterns.has(product.pattern)) {
      score += 1;
    }

    if (score > 0) {
      matches.push({
        product,
        score,
        reasons: [...new Set(reasons)],
      });
    }
  }

  matches.sort((a, b) => {
    if (sortBy === "price-asc") {
      if (a.product.priceInr !== b.product.priceInr) {
        return a.product.priceInr - b.product.priceInr;
      }
      return b.score - a.score;
    }
    if (sortBy === "price-desc") {
      if (b.product.priceInr !== a.product.priceInr) {
        return b.product.priceInr - a.product.priceInr;
      }
      return b.score - a.score;
    }
    if (b.score !== a.score) return b.score - a.score;
    return a.product.priceInr - b.product.priceInr;
  });

  return matches;
}

export function formatInr(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildSearchSimilarUrl(product) {
  const query = `${product.name} ${product.colors.join(" ")} ${product.category}`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}
