const COLOR_SWATCH = {
  black: "#1f1d1b",
  white: "#f6f5f2",
  ivory: "#f2ece1",
  beige: "#d8c7b0",
  brown: "#6e4733",
  navy: "#1f2e47",
  blue: "#436b95",
  green: "#355e4b",
  olive: "#636b46",
  red: "#a93b35",
  burgundy: "#6a2330",
  pink: "#d99ea7",
  yellow: "#d6a43a",
  grey: "#737373",
  denim: "#3b5678",
  metallic: "#9ea3a8",
};

function CategoryGlyph({ category, fill }) {
  switch (category) {
    case "top":
      return (
        <path
          d="M28 24 L42 18 L50 24 L58 18 L72 24 L80 40 L68 45 L64 35 L64 80 L36 80 L36 35 L32 45 L20 40 Z"
          fill={fill}
          stroke="#181615"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      );
    case "bottom":
      return (
        <path
          d="M34 18 L66 18 L70 82 L54 82 L50 46 L46 82 L30 82 Z"
          fill={fill}
          stroke="#181615"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      );
    case "dress":
      return (
        <path
          d="M38 18 L62 18 L58 40 L74 82 L26 82 L42 40 Z"
          fill={fill}
          stroke="#181615"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      );
    case "outerwear":
      return (
        <path
          d="M26 24 L42 16 L50 26 L58 16 L74 24 L82 46 L70 50 L66 36 L66 82 L34 82 L34 36 L30 50 L18 46 Z M50 26 L50 82"
          fill={fill}
          stroke="#181615"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      );
    case "footwear":
      return (
        <path
          d="M26 56 L42 36 L52 48 L78 58 C82 60 82 70 76 72 L24 72 Z"
          fill={fill}
          stroke="#181615"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      );
    case "bag":
      return (
        <g>
          <path
            d="M38 34 C38 22 62 22 62 34"
            fill="none"
            stroke="#181615"
            strokeWidth="2"
          />
          <rect
            x="28"
            y="34"
            width="44"
            height="42"
            rx="6"
            fill={fill}
            stroke="#181615"
            strokeWidth="1.75"
          />
        </g>
      );
    default:
      return (
        <circle
          cx="50"
          cy="50"
          r="24"
          fill={fill}
          stroke="#181615"
          strokeWidth="1.75"
        />
      );
  }
}

export default function ProductArtwork({ category, colors }) {
  const primaryColor = COLOR_SWATCH[colors?.[0]] || "#d8c7b0";

  return (
    <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
      <svg
        viewBox="0 0 100 100"
        className="h-28 w-28"
        role="img"
        aria-label={`${category} illustration`}
      >
        <CategoryGlyph category={category} fill={primaryColor} />
      </svg>

      <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1">
        {(colors || []).slice(0, 3).map((color) => (
          <span
            key={color}
            title={color}
            className="h-3.5 w-3.5 rounded-full border border-black/20"
            style={{ backgroundColor: COLOR_SWATCH[color] || "#ccc" }}
          />
        ))}
      </div>
    </div>
  );
}
