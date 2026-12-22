"use client";

import { useId } from "react";
import { formatPrice } from "@/lib/money";

// Choose a design by its picture and name (radio chips with a small thumbnail, no dropdown).
export function DesignPicker({ designs, value, onChange, error }) {
  const errorId = useId();
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="mb-2 text-[15px] font-semibold">Design</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {designs.map((design) => {
          const checked = value === design.id;
          const unavailable = !design.available;
          return (
            <label
              key={design.id}
              className={`flex items-center gap-2.5 rounded-2xl p-1.5 pr-3 ring-inset transition-shadow ${
                unavailable ? "cursor-not-allowed opacity-55" : "cursor-pointer"
              } ${checked ? "bg-rose-soft ring-2 ring-rose" : "ring-1 ring-line"} ${
                !unavailable && !checked ? "hover:ring-muted" : ""
              } has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose has-[:focus-visible]:outline-offset-2`}
            >
              <input
                type="radio"
                name="designId"
                value={design.id}
                checked={checked}
                disabled={unavailable}
                onChange={() => onChange(design.id)}
                className="sr-only"
              />
              <span className="block h-11 w-16 shrink-0 overflow-hidden rounded-xl bg-tile">
                <img src={design.image} alt="" className="size-full object-contain" loading="lazy" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] leading-tight font-semibold">{design.name}</span>
                <span className="block text-[13px] text-muted">
                  {unavailable ? "Not available" : formatPrice(design.price)}
                </span>
              </span>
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
