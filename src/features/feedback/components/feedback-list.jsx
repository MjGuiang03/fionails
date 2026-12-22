"use client";

import { useEffect, useState } from "react";
import { formatDate, formatTime } from "@/lib/dates";
import { useAdminApi } from "@/features/admin/use-admin-api";
import { useNotify } from "@/features/admin/components/admin-shell";
import { Stars } from "./feedback-form";

const sentOn = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// What clients said after their appointments, newest first, with the average rating.
export function FeedbackList() {
  const call = useAdminApi();
  const notify = useNotify();
  const [data, setData] = useState(null);

  useEffect(() => {
    call("/api/admin/feedback")
      .then(setData)
      .catch((err) => notify(err.message, "error"));
  }, [call, notify]);

  return (
    <section aria-labelledby="feedback-title" className="admin-card p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="feedback-title" className="text-[22px]">
            Feedback
          </h1>
          <p className="mt-0.5 text-[14px] text-muted">
            Clients can rate their nails after you tap Finish on their booking.
          </p>
        </div>
        {data?.count > 0 && (
          <div className="flex items-center gap-3 rounded-2xl bg-tile px-4 py-2.5">
            <span className="font-title text-[32px] leading-none font-[575] tabular-nums">{data.average.toFixed(1)}</span>
            <span className="text-[14px] text-muted">
              <Stars rating={Math.round(data.average)} size="size-4" />
              <span className="block">
                from {data.count} {data.count === 1 ? "client" : "clients"}
              </span>
            </span>
          </div>
        )}
      </div>

      {!data ? (
        <p className="mt-6 text-muted">Loading…</p>
      ) : data.count === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line px-4 py-6 text-center text-muted">
          No feedback yet. It shows here once a client rates a finished appointment.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {data.items.map((f) => (
            <li key={f.id} className="rounded-2xl bg-tile p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{f.name}</p>
                  <p className="text-[14px] text-muted">
                    {[f.designName, f.colorName].filter(Boolean).join(", ")} · {formatDate(f.date)}, {formatTime(f.time)}
                  </p>
                </div>
                <Stars rating={f.rating} size="size-4" />
              </div>
              {f.comment ? (
                <p className="mt-2 text-[15px] whitespace-pre-line">&ldquo;{f.comment}&rdquo;</p>
              ) : (
                <p className="mt-2 text-[14px] text-muted">No comment.</p>
              )}
              <p className="mt-2 text-[13px] text-muted">Sent {sentOn(f.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
