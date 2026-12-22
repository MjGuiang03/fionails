"use client";

import { useId } from "react";

// Radio group shown as two or more side-by-side choices. options: [{ value, label, hint }]
export function SegmentedControl({ legend, name, options, value, onChange, error }) {
  const errorId = useId();
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="mb-2 text-[15px] font-semibold">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={`relative cursor-pointer rounded-xl px-3 py-2 ring-inset transition-shadow ${
                checked ? "bg-rose-soft ring-2 ring-rose" : "ring-1 ring-line hover:ring-muted"
              } has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose has-[:focus-visible]:outline-offset-2`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span className="block text-[15px] leading-tight font-semibold">{option.label}</span>
              {option.hint && <span className="block text-[13px] leading-snug text-muted">{option.hint}</span>}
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
