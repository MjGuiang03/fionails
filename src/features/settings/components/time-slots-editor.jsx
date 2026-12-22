"use client";

import { useId, useState } from "react";
import { SLOT_LENGTH_HOURS } from "@/config/constants";
import { formatTime, isTime } from "@/lib/dates";

// Appointment start times. Each time shows as a button clients can pick in the booking form,
// so the chips here look like those buttons. Changes reach clients after "Save settings".
export function TimeSlotsEditor({ value, onChange, error }) {
  const inputId = useId();
  const hintId = useId();
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState("");

  function add() {
    if (!isTime(draft)) return setDraftError("Pick a time first.");
    if (value.includes(draft)) return setDraftError(`${formatTime(draft)} is already on the list.`);
    onChange([...value, draft].sort());
    setDraft("");
    setDraftError("");
  }

  const shownError = draftError || error;

  return (
    <fieldset aria-describedby={hintId}>
      <legend className="font-semibold">Appointment times</legend>
      <p id={hintId} className="mt-1 text-[14px] text-muted">
        Clients pick one of these in the booking form. Each appointment is about {SLOT_LENGTH_HOURS} hours.
      </p>

      {value.length > 0 ? (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {value.map((time) => (
            <li key={time} className="flex min-h-11 items-center justify-between rounded-xl border border-line bg-white pl-3 pr-1">
              <span className="text-[15px] font-medium tabular-nums">{formatTime(time)}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((t) => t !== time))}
                aria-label={`Remove ${formatTime(time)}`}
                className="grid size-8 place-items-center rounded-full text-muted hover:bg-tile hover:text-ink"
              >
                <svg viewBox="0 0 20 20" className="size-3.5" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-line px-3 py-3 text-[15px] text-muted">
          No times yet. Clients can&apos;t book until you add one.
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label htmlFor={inputId} className="sr-only">
          New time
        </label>
        <input
          id={inputId}
          type="time"
          step={1800}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setDraftError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          aria-invalid={Boolean(shownError) || undefined}
          className="min-h-10 rounded-full bg-tile px-4 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-rose"
        />
        <button
          type="button"
          onClick={add}
          className="min-h-10 rounded-full border border-line px-4 text-[15px] font-medium text-ink hover:bg-tile"
        >
          Add time
        </button>
      </div>
      {shownError && (
        <p role="alert" className="mt-2 text-[14px] text-[#b3261e]">
          {shownError}
        </p>
      )}
    </fieldset>
  );
}
