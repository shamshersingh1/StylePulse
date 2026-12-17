import { CATALOGUE } from "./catalogue.js";

/**
 * Product-provider abstraction so StylePulse can swap the local Demo Catalogue
 * for live retailer or affiliate APIs once credentials are configured.
 */
export const DemoCatalogueProvider = {
  id: "demo-catalogue",
  label: "Demo Catalogue (Sample INR Items — Not Purchasable)",
  isLiveRetailer: false,

  listAll() {
    return CATALOGUE;
  },

  getById(id) {
    return CATALOGUE.find((item) => item.id === id) || null;
  },

  search({
    query = "",
    category = "all",
    department = "all",
    color = "all",
    style = "all",
    maxPrice = null,
    sortBy = "featured",
  } = {}) {
    const q = query.trim().toLowerCase();

    let results = CATALOGUE.filter((item) => {
      if (department !== "all" && item.department !== department) return false;
      if (category !== "all" && item.category !== category) return false;
      if (color !== "all" && !item.colors.includes(color)) return false;
      if (style !== "all" && !item.styles.includes(style)) return false;
      if (
        typeof maxPrice === "number" &&
        Number.isFinite(maxPrice) &&
        maxPrice > 0 &&
        item.priceInr > maxPrice
      ) {
        return false;
      }
      if (q) {
        const haystack = `${item.name} ${item.brand} ${item.description} ${item.colors.join(" ")} ${item.styles.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      results = [...results].sort((a, b) => a.priceInr - b.priceInr);
    } else if (sortBy === "price-desc") {
      results = [...results].sort((a, b) => b.priceInr - a.priceInr);
    }

    return results;
  },
};
