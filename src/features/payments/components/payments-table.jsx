"use client";

import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PAYMENT_STATUS } from "@/config/constants";
import { formatDate, formatTime } from "@/lib/dates";
import { formatPrice } from "@/lib/money";
import { useAdminApi } from "@/features/admin/use-admin-api";
import { useNotify } from "@/features/admin/components/admin-shell";
import { PaymentActions, PaymentBadge, PaymentReviewDialog, sentOn } from "./payment-review-dialog";

export { PaymentBadge };

const TABS = [
  { value: PAYMENT_STATUS.PENDING, label: "To check" },
  { value: PAYMENT_STATUS.VERIFIED, label: "Verified" },
  { value: PAYMENT_STATUS.REJECTED, label: "Rejected" },
  { value: "", label: "All" },
];

const MESSAGES = {
  [PAYMENT_STATUS.VERIFIED]: (p) => `${p.name}'s downpayment is verified.`,
  [PAYMENT_STATUS.REJECTED]: () => "Payment marked as rejected.",
  [PAYMENT_STATUS.PENDING]: () => "Moved back to To check.",
};

// Downpayment screenshots to check against the nail tech's payment app, then Verify or Reject.
export function PaymentsTable() {
  const call = useAdminApi();
  const notify = useNotify();
  const [tab, setTab] = useState(PAYMENT_STATUS.PENDING);
  const [data, setData] = useState({ payments: [], counts: {} });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [viewing, setViewing] = useState(null);
  const [toReject, setToReject] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await call(`/api/admin/payments?status=${tab}`));
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [call, tab, notify]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  async function setStatus(payment, status) {
    setBusyId(payment.id);
    try {
      await call(`/api/admin/payments/${payment.id}`, { method: "PATCH", body: { status } });
      notify(MESSAGES[status](payment));
      setViewing(null);
      await load();
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusyId("");
      setToReject(null);
    }
  }

  const actions = (p) => (
    <PaymentActions payment={p} busy={busyId === p.id} onSetStatus={(status) => setStatus(p, status)} onReject={() => setToReject(p)} />
  );

  const thumb = (p) => (
    <button
      type="button"
      onClick={() => setViewing(p)}
      className="block h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-tile ring-1 ring-line hover:ring-rose"
      aria-label={`View ${p.name}'s payment screenshot`}
    >
      <img src={p.proofUrl} alt="" loading="lazy" className="size-full object-cover" />
    </button>
  );

  return (
    <section aria-labelledby="payments-title" className="admin-card p-4 sm:p-6">
      <div>
        <h1 id="payments-title" className="text-[22px]">
          Downpayments
        </h1>
        <p className="mt-0.5 text-[14px] text-muted">Open each screenshot, find the payment in your app, then verify or reject it.</p>
      </div>

      <div role="tablist" aria-label="Payment status" className="mt-4 flex gap-1 overflow-x-auto">
        {TABS.map((t) => {
          const count = t.value ? data.counts[t.value] : undefined;
          return (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => setTab(t.value)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-[14px] font-medium ${
                tab === t.value ? "bg-ink text-white" : "bg-tile text-ink hover:bg-[#e8e8ed]"
              }`}
            >
              {t.label}
              {count !== undefined && <span className="ml-1.5 tabular-nums opacity-70">{count}</span>}
            </button>
          );
        })}
      </div>

      {loading ? (
        <p className="mt-6 text-muted">Loading…</p>
      ) : data.payments.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line px-4 py-6 text-center text-muted">
          {tab === PAYMENT_STATUS.PENDING ? "Nothing to check. All downpayments are done." : "No payments here yet."}
        </p>
      ) : (
        <>
          {/* Wide screens: a table. */}
          <table className="mt-4 hidden w-full text-left text-[14px] md:table">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-2 pr-3 font-medium">Screenshot</th>
                <th className="py-2 pr-3 font-medium">Client</th>
                <th className="py-2 pr-3 font-medium">Appointment</th>
                <th className="py-2 pr-3 text-right font-medium">Amount</th>
                <th className="py-2 pr-3 font-medium">Sent</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.payments.map((p) => (
                <tr key={p.id} className="border-b border-line/60 align-middle">
                  <td className="py-2.5 pr-3">{thumb(p)}</td>
                  <td className="py-2.5 pr-3">
                    <span className="block font-semibold">{p.name}</span>
                    <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} className="text-rose hover:underline">
                      {p.phone}
                    </a>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="block">
                      {formatDate(p.date)}, {formatTime(p.time)}
                    </span>
                    <span className="text-muted">{[p.designName, p.colorName].filter(Boolean).join(", ")}</span>
                    {p.bookingStatus === "cancelled" && <span className="block text-[13px] text-[#b3261e]">Booking cancelled</span>}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">
                    {formatPrice(p.amount)}
                    <span className="block text-[13px] font-normal text-muted">{p.method}</span>
                  </td>
                  <td className="py-2.5 pr-3 text-muted">{sentOn(p.sentAt)}</td>
                  <td className="py-2.5 pr-3">
                    <PaymentBadge status={p.status} />
                  </td>
                  <td className="py-2.5 text-right">{actions(p)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Phones: one card per payment. */}
          <ul className="mt-3 divide-y divide-line/70 md:hidden">
            {data.payments.map((p) => (
              <li key={p.id} className="flex gap-3 py-3">
                {thumb(p)}
                <div className="min-w-0 flex-1 space-y-1 text-[14px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[15px] font-semibold">{p.name}</span>
                    <PaymentBadge status={p.status} />
                  </div>
                  <p className="text-muted">
                    {formatPrice(p.amount)} {p.method} · {formatDate(p.date)}, {formatTime(p.time)}
                  </p>
                  {p.bookingStatus === "cancelled" && <p className="text-[13px] text-[#b3261e]">Booking cancelled</p>}
                  <div className="pt-1">{actions(p)}</div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <PaymentReviewDialog
        payment={viewing}
        busy={Boolean(viewing) && busyId === viewing.id}
        onClose={() => setViewing(null)}
        onSetStatus={(status) => setStatus(viewing, status)}
      />

      <ConfirmDialog
        open={Boolean(toReject)}
        title="Reject this downpayment?"
        message={
          toReject
            ? `${toReject.name}, ${formatPrice(toReject.amount)}. The booking stays on your schedule. Message ${toReject.name.split(" ")[0]} to sort it out, or cancel the booking.`
            : ""
        }
        confirmLabel="Reject payment"
        danger
        busy={Boolean(busyId)}
        onClose={() => setToReject(null)}
        onConfirm={() => setStatus(toReject, PAYMENT_STATUS.REJECTED)}
      />
    </section>
  );
}
