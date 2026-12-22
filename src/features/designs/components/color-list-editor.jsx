"use client";

import { MAX_COLORS_PER_DESIGN } from "@/config/constants";
import { isColorAvailable } from "../design-colors";

// Edit the colors clients can pick for one design: name + color for each, on/off, add or remove rows.
// A color turned off stays on the list but clients can't pick it until it's turned back on.
// Existing colors keep their id so past bookings stay linked.
export function ColorListEditor({ colors, onChange, error }) {
  const update = (index, patch) => onChange(colors.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  const remove = (index) => onChange(colors.filter((_, i) => i !== index));
  const add = () => onChange([...colors, { id: "", name: "", hex: "#f6c9d0", available: true }]);

  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold">Colors clients can choose</legend>
      <p className="mt-1 mb-3 text-[15px] text-muted">
        Turn a color off when you run out of it; clients see it crossed out. Leave the list empty if this design has no color choice.
      </p>

      {colors.length > 0 && (
        <ul className="space-y-2">
          {colors.map((color, index) => (
            <li key={color.id || `new-${index}`} className="flex items-center gap-2">
              <label className="relative block size-11 shrink-0 cursor-pointer overflow-hidden rounded-full ring-1 ring-inset ring-black/15 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose" style={{ backgroundColor: color.hex }}>
                <span className="sr-only">Pick the color for {color.name || "this color"}</span>
                <input
                  type="color"
                  value={color.hex}
                  onChange={(e) => update(index, { hex: e.target.value })}
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                />
              </label>
              <label className="sr-only" htmlFor={`color-name-${index}`}>
                Color name
              </label>
              <input
                id={`color-name-${index}`}
                value={color.name}
                maxLength={30}
                placeholder="Color name, e.g. Baby pink"
                onChange={(e) => update(index, { name: e.target.value })}
                className="min-h-11 w-full min-w-0 flex-1 rounded-xl px-4 ring-1 ring-inset ring-line focus:outline-none focus:ring-2 focus:ring-rose"
              />
              <button
                type="button"
                role="switch"
                aria-checked={isColorAvailable(color)}
                aria-label={`${color.name || "This color"} can be picked`}
                onClick={() => update(index, { available: !isColorAvailable(color) })}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-1.5 text-[14px]"
              >
                <span className={`relative h-6 w-10 rounded-full transition-colors ${isColorAvailable(color) ? "bg-ok" : "bg-[#d1d1d6]"}`}>
                  <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${isColorAvailable(color) ? "left-[18px]" : "left-0.5"}`} />
                </span>
                <span className="w-7 text-left text-muted">{isColorAvailable(color) ? "On" : "Off"}</span>
              </button>
              <button
                type="button"
                onClick={() => remove(index)}
                className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-tile hover:text-ink"
                aria-label={`Remove ${color.name || "this color"}`}
              >
                <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}

      {colors.length < MAX_COLORS_PER_DESIGN && (
        <button
          type="button"
          onClick={add}
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-tile px-4 text-[15px] font-medium hover:bg-[#e8e8ed]"
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Add a color
        </button>
      )}
      {error && <p className="mt-2 text-[15px] text-[#b3261e]">{error}</p>}
    </fieldset>
  );
}
