"use client";

import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { BOOKING_STATUS, TAKEN_STATUSES } from "@/config/constants";
import { formatDate, formatTime, isPast, todayISO } from "@/lib/dates";
import { useAdminApi } from "@/features/admin/use-admin-api";
import { BookingRow } from "./booking-row";
import { DateNav } from "./date-nav";

const PAYMENT_MESSAGES = { verified: "Downpayment verified.", rejected: "Payment marked as rejected.", pending: "Moved back to To check." };

// The nail tech's day: every time slot, who booked it, and Finish / Cancel.
export function DaySchedule({ date, onDateChange, slots, onChanged, notify }) {
  const call = useAdminApi();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [toCancel, setToCancel] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await call(`/api/admin/bookings?date=${date}`);
      setBookings(data.bookings);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [call, date]);

  useEffect(() => {
    setLoading(true);
    load();
    const timer = setInterval(load, 60000); // new client bookings show up without a reload
    return () => clearInterval(timer);
  }, [load]);

  async function setStatus(booking, status, message) {
    setBusyId(booking.id);
    try {
      await call(`/api/admin/bookings/${booking.id}`, { method: "PATCH", body: { status } });
      await load();
      onChanged();
      notify(message);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusyId("");
      setToCancel(null);
    }
  }

  async function setPaymentStatus(booking, status) {
    setBusyId(booking.id);
    try {
      await call(`/api/admin/payments/${booking.id}`, { method: "PATCH", body: { status } });
      await load();
      notify(PAYMENT_MESSAGES[status]);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusyId("");
    }
  }

  const active = bookings.filter((b) => TAKEN_STATUSES.includes(b.status));
  const cancelled = bookings.filter((b) => b.status === BOOKING_STATUS.CANCELLED);
  // Show every slot, plus any booking at a time that was later removed from the slot list.
  const times = [...new Set([...slots, ...active.map((b) => b.time)])].sort();
  const openCount = times.filter((t) => !active.some((b) => b.time === t) && !isPast(date, t)).length;
  const doneCount = active.filter((b) => b.status === BOOKING_STATUS.DONE).length;
  const isToday = date === todayISO();

  return (
    <section aria-labelledby="day-title" className="admin-card p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="day-title" className="text-[clamp(1.5rem,2.6vw,2rem)]">
            {isToday && <span className="text-rose">Today, </span>}
            {formatDate(date, { weekday: "long", month: "long", day: "numeric" })}
          </h1>
          <p className="mt-0.5 text-[15px] text-muted" aria-live="polite">
            {loading ? "Loading…" : `${active.length - doneCount} to do · ${doneCount} finished · ${openCount} open`}
          </p>
        </div>
        <DateNav date={date} onChange={onDateChange} />
      </div>

      {error && <p className="mt-4 rounded-xl bg-[#fbeceb] px-4 py-3 text-[#b3261e]">{error}</p>}

      <ol className="mt-5 space-y-2">
        {times.map((time) => {
          const booking = active.find((b) => b.time === time);
          return (
            <li key={time} className="grid items-start gap-1 sm:grid-cols-[4rem_1fr] sm:gap-3">
              <p className="text-[15px] font-semibold tabular-nums sm:pt-2.5">{formatTime(time)}</p>
              {booking ? (
                <BookingRow
                  booking={booking}
                  busy={busyId === booking.id}
                  onFinish={() =>
                    setStatus(
                      booking,
                      BOOKING_STATUS.DONE,
                      `Finished. ${booking.name.split(" ")[0]} gets a thank-you and can leave feedback.`
                    )
                  }
                  onUndo={() => setStatus(booking, BOOKING_STATUS.BOOKED, "Moved back to to-do.")}
                  onCancel={() => setToCancel(booking)}
                  onPaymentStatus={(status) => setPaymentStatus(booking, status)}
                />
              ) : (
                <p className="rounded-xl border border-dashed border-line px-3 py-2.5 text-[15px] text-muted">
                  {isPast(date, time) ? "Nothing was booked" : "Open — clients can book this time"}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {cancelled.length > 0 && (
        <div className="mt-6">
          <h2 className="font-sans text-[17px] font-semibold tracking-normal">Cancelled on this day</h2>
          <ul className="mt-3 divide-y divide-line">
            {cancelled.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-[15px]">
                <span>
                  <span className="font-semibold tabular-nums">{formatTime(b.time)}</span> · {b.name} · {b.designName}
                </span>
                <button
                  type="button"
                  onClick={() => setStatus(b, BOOKING_STATUS.BOOKED, `${b.name}'s booking is back on.`)}
                  disabled={busyId === b.id}
                  className="min-h-9 rounded-full px-3 text-rose hover:bg-rose-soft"
                >
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Cancel this booking?"
        message={
          toCancel
            ? `${toCancel.name}, ${formatTime(toCancel.time)}. The time opens again for other clients. Let ${toCancel.name.split(" ")[0]} know.`
            : ""
        }
        confirmLabel="Cancel booking"
        danger
        busy={Boolean(busyId)}
        onClose={() => setToCancel(null)}
        onConfirm={() => setStatus(toCancel, BOOKING_STATUS.CANCELLED, "Booking cancelled. The time is open again.")}
      />
    </section>
  );
}
