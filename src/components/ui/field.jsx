"use client";

import { useId } from "react";

const INPUT =
  "block w-full rounded-xl bg-white px-4 text-ink ring-1 ring-inset ring-line placeholder:text-[#a1a1a6] focus:outline-none focus:ring-2 focus:ring-rose";

// Label + input (or textarea) + error message, wired together for screen readers.
// compact: smaller label and input, for dense forms like the booking modal.
export function Field({ label, hint, error, multiline = false, compact = false, className = "", ...inputProps }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  const Tag = multiline ? "textarea" : "input";

  return (
    <div className={className}>
      <label htmlFor={id} className={`block font-semibold ${compact ? "mb-1 text-[15px]" : "mb-1.5"}`}>
        {label}
      </label>
      {hint && (
        <p id={hintId} className="mb-2 text-[15px] text-muted">
          {hint}
        </p>
      )}
      <Tag
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${INPUT} ${compact ? "py-2.5 text-[16px]" : "py-3 text-[17px]"} ${error ? "ring-[#b3261e]" : ""} ${multiline ? "min-h-24 resize-y" : ""}`}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-[15px] text-[#b3261e]">
          {error}
        </p>
      )}
    </div>
  );
}
