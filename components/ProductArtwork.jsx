import { COLOR_SWATCH } from "@/lib/colorSwatches";

function CategoryGlyph({ category, fill }) {
  switch (category) {
    case "top":
      return (
        <path
          d="M28 24 L42 18 L50 24 L58 18 L72 24 L80 40 L68 45 L64 35 L64 80 L36 80 L36 35 L32 45 L20 40 Z"
          fill={fill}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case "bottom":
      return (
        <path
          d="M34 18 L66 18 L70 82 L54 82 L50 46 L46 82 L30 82 Z"
          fill={fill}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case "dress":
      return (
        <path
          d="M38 18 L62 18 L58 40 L74 82 L26 82 L42 40 Z"
          fill={fill}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case "outerwear":
      return (
        <path
          d="M26 24 L42 16 L50 26 L58 16 L74 24 L82 46 L70 50 L66 36 L66 82 L34 82 L34 36 L30 50 L18 46 Z M50 26 L50 82"
          fill={fill}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case "footwear":
      return (
        <path
          d="M26 56 L42 36 L52 48 L78 58 C82 60 82 70 76 72 L24 72 Z"
          fill={fill}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case "bag":
      return (
        <g>
          <path
            d="M38 34 C38 22 62 22 62 34"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="28"
            y="34"
            width="44"
            height="42"
            rx="5"
            fill={fill}
            stroke="currentColor"
            strokeWidth="1.6"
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
          stroke="currentColor"
          strokeWidth="1.6"
        />
      );
  }
}

export default function ProductArtwork({ category, colors }) {
  const primaryColor = COLOR_SWATCH[colors?.[0]] || "#dfd9db";

  return (
    <div
      className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)]"
      style={{
        background: `radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.97) 0%, rgba(255, 255, 255, 0.55) 34%, transparent 64%), linear-gradient(145deg, ${primaryColor}26, var(--almond) 55%, ${primaryColor}17)`, color: "var(--navy)",
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute h-32 w-32 rounded-full border border-black/5"
      />
      <svg
        viewBox="0 0 100 100"
        className="relative h-28 w-28 text-[var(--navy)] drop-shadow-sm"
        role="img"
        aria-label={`${category} illustration`}
      >
        <CategoryGlyph category={category} fill={primaryColor} />
      </svg>

      <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
        {(colors || []).slice(0, 3).map((color) => (
          <span
            key={color}
            title={color}
            className="h-3.5 w-3.5 rounded-full border border-[color:rgba(30,61,89,0.25)]"
            style={{ backgroundColor: COLOR_SWATCH[color] || "#ccc" }}
          />
        ))}
      </div>
    </div>
  );
}
