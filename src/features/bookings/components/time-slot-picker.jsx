"use client";

import { useId } from "react";
import { formatTime, isPast } from "@/lib/dates";

// One button per time. Booked and passed times are crossed out and can't be chosen.
export function TimeSlotPicker({ date, slots, taken = [], value, onChange, loading, error }) {
  const errorId = useId();
  const hintId = useId();
  const states = slots.map((time) => ({
    time,
    state: taken.includes(time) ? "booked" : date && isPast(date, time) ? "past" : "open",
  }));
  const anyOpen = states.some((s) => s.state === "open");

  return (
    <fieldset aria-describedby={[hintId, error && errorId].filter(Boolean).join(" ")} aria-busy={loading || undefined}>
      <legend className="mb-1 text-[15px] font-semibold">Time</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {states.map(({ time, state }) => {
          const checked = value === time;
          const disabled = state !== "open";
          return (
            <label
              key={time}
              title={state === "booked" ? "Booked" : state === "past" ? "Passed" : undefined}
              className={`relative rounded-xl px-2 py-2.5 text-center text-[15px] font-semibold ring-inset ${
                disabled ? "cursor-not-allowed bg-tile text-[#8e8e93] line-through decoration-1" : "cursor-pointer"
              } ${checked ? "bg-rose text-white ring-2 ring-rose" : disabled ? "" : "ring-1 ring-line hover:ring-muted"}
              has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose has-[:focus-visible]:outline-offset-2`}
            >
              <input
                type="radio"
                name="time"
                value={time}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(time)}
                className="sr-only"
              />
              {formatTime(time)}
              {disabled && <span className="sr-only">, {state === "booked" ? "booked" : "passed"}</span>}
            </label>
          );
        })}
      </div>
      <p id={hintId} className="mt-2 text-[13px] text-muted">
        {!loading && date && !anyOpen
          ? "No open times on this day. Try another date."
          : "About two hours each. Crossed-out times are booked."}
      </p>
      {error && (
        <p id={errorId} className="mt-1 text-[15px] text-[#b3261e]">
          {error}
        </p>
      )}
    </fieldset>
  );
}
