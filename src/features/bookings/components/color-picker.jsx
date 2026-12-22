"use client";

import { useId } from "react";
import { isColorAvailable } from "@/features/designs/design-colors";

// Choose one of the colors the nail tech offers for the chosen design.
// compact: smaller swatches and no helper line, for the booking modal.
// Colors the nail tech turned off are shown crossed out and can't be picked.
export function ColorPicker({ design, value, onChange, error, compact = false }) {
  const errorId = useId();
  if (!design?.colors?.length) return null;
  const chosen = design.colors.find((c) => c.id === value);

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className={compact ? "mb-2 text-[15px] font-semibold" : "mb-1.5 text-[19px] font-semibold"}>
        Color{compact && chosen && <span className="font-normal text-muted"> · {chosen.name}</span>}
      </legend>
      {!compact && (
        <p className="mb-3 text-[15px] text-muted">
          {chosen ? `${chosen.name} for ${design.name}` : `Colors for ${design.name}`}
        </p>
      )}
      <div className={`flex flex-wrap ${compact ? "gap-2" : "gap-2.5"}`}>
        {design.colors.map((color) => {
          const checked = value === color.id;
          const off = !isColorAvailable(color);
          return (
            <label
              key={color.id}
              title={off ? "Not available right now" : undefined}
              className={`inline-flex items-center rounded-full ring-inset ${off ? "cursor-not-allowed bg-tile text-[#8e8e93]" : "cursor-pointer"} ${
                compact ? "min-h-9 gap-2 py-1 pr-3 pl-1 text-[15px]" : "min-h-11 gap-2.5 py-1.5 pr-4 pl-1.5"
              } ${
                checked ? "bg-rose-soft ring-2 ring-rose" : off ? "" : "ring-1 ring-line hover:ring-muted"
              } has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose has-[:focus-visible]:outline-offset-2`}
            >
              <input
                type="radio"
                name="colorId"
                value={color.id}
                checked={checked}
                disabled={off}
                onChange={() => onChange(color.id)}
                className="sr-only"
              />
              <span
                className={`block rounded-full ring-1 ring-inset ring-black/15 ${compact ? "size-7" : "size-8"} ${off ? "opacity-40" : ""}`}
                style={{ backgroundColor: color.hex }}
                aria-hidden="true"
              />
              <span className={off ? "font-medium line-through decoration-1" : "font-medium"}>{color.name}</span>
              {off && <span className="sr-only">, not available</span>}
            </label>
          );
        })}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-[15px] text-[#b3261e]">
          {error}
        </p>
      )}
    </fieldset>
  );
}
