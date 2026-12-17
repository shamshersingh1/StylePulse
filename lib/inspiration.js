/**
 * Curated sample editorial inspiration looks for /discover.
 * Clearly labelled as curated sample content rather than live social feeds.
 */
export const INSPIRATION_LOOKS = [
  {
    id: "insp-01",
    title: "Monsoon Linen & Indigo",
    category: "college",
    occasion: "everyday",
    style: "minimalist",
    season: "monsoon",
    budgetInr: 4500,
    colors: ["ivory", "denim", "brown"],
    paletteHex: ["#f2ece1", "#3b5678", "#6e4733"],
    summary:
      "Breathable ivory button-down half-tucked into relaxed indigo denim with tan leather sandals.",
    stylingTip: "Roll sleeves twice above the wrist and add a canvas tote for campus days.",
    items: [
      { category: "top", label: "Ivory Linen Shirt", colors: ["ivory"] },
      { category: "bottom", label: "Relaxed Indigo Denim", colors: ["denim"] },
      { category: "footwear", label: "Tan Leather Loafers", colors: ["brown"] },
    ],
    analysisSeed: {
      isOutfit: true,
      items: [
        { category: "top", colors: ["ivory"], pattern: "solid", styles: ["minimalist", "casual"] },
        { category: "bottom", colors: ["denim"], pattern: "solid", styles: ["casual", "classic"] },
        { category: "footwear", colors: ["brown"], pattern: "solid", styles: ["classic"] },
      ],
      aesthetics: ["relaxed editorial", "campus minimalist"],
      occasions: ["everyday", "brunch"],
    },
  },
  {
    id: "insp-02",
    title: "Boardroom Sandstone Tailoring",
    category: "office",
    occasion: "work",
    style: "old money",
    season: "all-season",
    budgetInr: 8500,
    colors: ["beige", "navy", "black"],
    paletteHex: ["#d8c7b0", "#1f2e47", "#1f1d1b"],
    summary:
      "Crisp white Oxford layered under a sandstone cropped trench with navy tailored trousers.",
    stylingTip: "Anchor the neutral palette with a structured black tote and brushed-steel watch.",
    items: [
      { category: "top", label: "Crisp White Oxford", colors: ["white"] },
      { category: "outerwear", label: "Sandstone Trench", colors: ["beige"] },
      { category: "bottom", label: "Navy Tailored Trousers", colors: ["navy"] },
    ],
    analysisSeed: {
      isOutfit: true,
      items: [
        { category: "top", colors: ["white"], pattern: "solid", styles: ["classic", "formal"] },
        { category: "outerwear", colors: ["beige"], pattern: "solid", styles: ["classic", "smart-casual"] },
        { category: "bottom", colors: ["navy"], pattern: "solid", styles: ["formal", "classic"] },
      ],
      aesthetics: ["quiet luxury", "tailored office"],
      occasions: ["work", "date-night"],
    },
  },
  {
    id: "insp-03",
    title: "Evening Burgundy Satin",
    category: "party",
    occasion: "date-night",
    style: "luxury-inspired",
    season: "all-season",
    budgetInr: 7500,
    colors: ["burgundy", "black", "metallic"],
    paletteHex: ["#6a2330", "#1f1d1b", "#9ea3a8"],
    summary:
      "Bias-cut burgundy slip silhouette paired with block heels and subtle metallic accents.",
    stylingTip: "Keep jewellery minimal—let the deep wine tone carry the evening mood.",
    items: [
      { category: "dress", label: "Burgundy Satin Slip", colors: ["burgundy"] },
      { category: "footwear", label: "Espresso Block Heels", colors: ["brown"] },
      { category: "accessory", label: "Brushed Silver Watch", colors: ["metallic"] },
    ],
    analysisSeed: {
      isOutfit: true,
      items: [
        { category: "dress", colors: ["burgundy"], pattern: "solid", styles: ["formal", "minimalist"] },
        { category: "footwear", colors: ["brown"], pattern: "solid", styles: ["formal"] },
      ],
      aesthetics: ["evening editorial", "sleek minimalist"],
      occasions: ["date-night", "party"],
    },
  },
  {
    id: "insp-04",
    title: "Festive Ochre & Olive Fusion",
    category: "traditional",
    occasion: "festive",
    style: "modern fusion",
    season: "festive",
    budgetInr: 9000,
    colors: ["olive", "yellow", "ivory"],
    paletteHex: ["#636b46", "#d6a43a", "#f2ece1"],
    summary:
      "Botanical olive kurta tunic layered with an ochre jacquard jacket for sangeet or Diwali evenings.",
    stylingTip: "Balance ornate jacquard texture with clean ivory trousers or neutral footwear.",
    items: [
      { category: "top", label: "Olive Botanical Kurta", colors: ["olive"] },
      { category: "outerwear", label: "Ochre Jacquard Jacket", colors: ["yellow", "metallic"] },
      { category: "footwear", label: "Tan Leather Loafers", colors: ["brown"] },
    ],
    analysisSeed: {
      isOutfit: true,
      items: [
        { category: "top", colors: ["olive"], pattern: "floral", styles: ["festive", "bohemian"] },
        { category: "outerwear", colors: ["yellow", "metallic"], pattern: "textured", styles: ["festive"] },
      ],
      aesthetics: ["modern Indian fusion", "warm festive"],
      occasions: ["festive", "wedding-guest"],
    },
  },
  {
    id: "insp-05",
    title: "Studio Streetwear Cargo",
    category: "casual",
    occasion: "everyday",
    style: "streetwear",
    season: "all-season",
    budgetInr: 5500,
    colors: ["black", "olive", "white"],
    paletteHex: ["#1f1d1b", "#636b46", "#f6f5f2"],
    summary:
      "Heavyweight boxy black tee tucked loosely into sage cargo trousers with chalk court sneakers.",
    stylingTip: "Add a stone nylon crossbody sling for hands-free city errands.",
    items: [
      { category: "top", label: "Heavyweight Boxy Tee", colors: ["black"] },
      { category: "bottom", label: "Sage Cargo Pants", colors: ["olive"] },
      { category: "footwear", label: "Chalk Court Sneakers", colors: ["white"] },
    ],
    analysisSeed: {
      isOutfit: true,
      items: [
        { category: "top", colors: ["black"], pattern: "solid", styles: ["streetwear", "minimalist"] },
        { category: "bottom", colors: ["olive"], pattern: "solid", styles: ["streetwear", "casual"] },
        { category: "footwear", colors: ["white"], pattern: "solid", styles: ["athleisure", "casual"] },
      ],
      aesthetics: ["urban utilitarian", "off-duty streetwear"],
      occasions: ["everyday", "travel"],
    },
  },
  {
    id: "insp-06",
    title: "Sunday Brunch Poplin & Scarf",
    category: "casual",
    occasion: "brunch",
    style: "smart casual",
    season: "summer",
    budgetInr: 6200,
    colors: ["blue", "white", "beige"],
    paletteHex: ["#436b95", "#f6f5f2", "#d8c7b0"],
    summary:
      "Indigo striped poplin shirt paired with sandstone pleated trousers and a silk pocket scarf.",
    stylingTip: "Knot the abstract silk scarf on your tote handle for an editorial pop of color.",
    items: [
      { category: "top", label: "Indigo Striped Shirt", colors: ["blue", "white"] },
      { category: "bottom", label: "Sandstone Pleated Trousers", colors: ["beige"] },
      { category: "accessory", label: "Abstract Silk Scarf", colors: ["blue", "yellow"] },
    ],
    analysisSeed: {
      isOutfit: true,
      items: [
        { category: "top", colors: ["blue", "white"], pattern: "striped", styles: ["smart-casual", "classic"] },
        { category: "bottom", colors: ["beige"], pattern: "solid", styles: ["smart-casual", "minimalist"] },
        { category: "accessory", colors: ["blue", "yellow"], pattern: "abstract", styles: ["smart-casual"] },
      ],
      aesthetics: ["sunlit brunch", "relaxed classic"],
      occasions: ["brunch", "travel"],
    },
  },
];
