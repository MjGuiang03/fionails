"use client";

import { addDays, todayISO } from "@/lib/dates";

const NAV_BUTTON =
  "inline-flex min-h-9 items-center justify-center rounded-full bg-tile px-3.5 text-[14px] font-medium text-ink hover:bg-[#e8e8ed] disabled:opacity-45";

// Previous day / Today / next day, plus a date input to jump anywhere.
export function DateNav({ date, onChange }) {
  const today = todayISO();
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" className={NAV_BUTTON} onClick={() => onChange(addDays(date, -1))} aria-label="Previous day">
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
          <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button type="button" className={NAV_BUTTON} onClick={() => onChange(today)} disabled={date === today}>
        Today
      </button>
      <button type="button" className={NAV_BUTTON} onClick={() => onChange(addDays(date, 1))} aria-label="Next day">
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
          <path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <label className="sr-only" htmlFor="schedule-date">
        Go to date
      </label>
      <input
        id="schedule-date"
        type="date"
        value={date}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="min-h-9 rounded-full bg-tile px-3.5 text-[14px] text-ink focus:outline-none focus:ring-2 focus:ring-rose"
      />
    </div>
  );
}
