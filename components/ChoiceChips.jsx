"use client";

export default function ChoiceChips({
  options,
  selected,
  onToggle,
  swatches = null,
  ariaLabel,
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(option)}
            className="chip chip-button capitalize"
          >
            {swatches ? (
              <span
                className="swatch-dot"
                style={{ backgroundColor: swatches[option] || "var(--stone)" }}
                aria-hidden="true"
              />
            ) : null}
            {option.replace(/-/g, " ")}
          </button>
        );
      })}
    </div>
  );
}
