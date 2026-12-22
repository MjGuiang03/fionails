"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { PAYMENT_STATUS, PAYMENT_STATUS_LABEL } from "@/config/constants";
import { formatDate, formatTime } from "@/lib/dates";
import { formatPrice } from "@/lib/money";

const BADGE = {
  [PAYMENT_STATUS.PENDING]: "bg-[#fff4dc] text-[#8a5a00]",
  [PAYMENT_STATUS.VERIFIED]: "bg-[#e7f3ec] text-ok",
  [PAYMENT_STATUS.REJECTED]: "bg-[#fbeceb] text-[#b3261e]",
};

export function PaymentBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap ${BADGE[status]}`}>
      {PAYMENT_STATUS_LABEL[status]}
    </span>
  );
}

export const sentOn = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

// The same shape from a schedule booking, for the dialog below.
export const paymentFromBooking = (b) =>
  b.payment && {
    id: b.id,
    name: b.name,
    date: b.date,
    time: b.time,
    amount: b.payment.amount,
    method: b.payment.method,
    status: b.payment.status,
    sentAt: b.payment.sentAt,
    proofUrl: `/api/admin/payments/${b.id}/proof`,
  };

// Verify / Reject (to check) or Undo (already decided). Reject asks first.
export function PaymentActions({ payment, busy, onSetStatus, onReject }) {
  if (payment.status === PAYMENT_STATUS.PENDING) {
    return (
      <div className="flex gap-1.5">
        <Button variant="dark" size="sm" onClick={() => onSetStatus(PAYMENT_STATUS.VERIFIED)} disabled={busy}>
          Verify
        </Button>
        <Button variant="quiet" size="sm" onClick={onReject} disabled={busy}>
          Reject
        </Button>
      </div>
    );
  }
  return (
    <Button variant="quiet" size="sm" onClick={() => onSetStatus(PAYMENT_STATUS.PENDING)} disabled={busy}>
      Undo
    </Button>
  );
}

// The client's payment screenshot, full size, with the actions. Used on Payments and on the schedule.
// onSetStatus(status) saves the change; it should return a promise.
export function PaymentReviewDialog({ payment, busy = false, onClose, onSetStatus }) {
  const [confirmReject, setConfirmReject] = useState(false);

  async function reject() {
    await onSetStatus(PAYMENT_STATUS.REJECTED);
    setConfirmReject(false);
  }

  return (
    <>
      <Dialog
        open={Boolean(payment)}
        onClose={onClose}
        size="md"
        compact
        title={payment ? `${payment.name} · ${formatPrice(payment.amount)}` : ""}
        footer={
          payment && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PaymentBadge status={payment.status} />
              <PaymentActions payment={payment} busy={busy} onSetStatus={onSetStatus} onReject={() => setConfirmReject(true)} />
            </div>
          )
        }
      >
        {payment && (
          <div className="space-y-3 pt-2">
            <p className="text-[14px] text-muted">
              {payment.method} · sent {sentOn(payment.sentAt)} · for {formatDate(payment.date)}, {formatTime(payment.time)}
            </p>
            <p className="text-[14px] text-muted">Find this payment in your {payment.method} history, then verify or reject it.</p>
            <a href={payment.proofUrl} target="_blank" rel="noopener" className="block">
              <img
                src={payment.proofUrl}
                alt={`${payment.name}'s payment screenshot`}
                className="mx-auto max-h-[60vh] rounded-xl bg-tile object-contain"
              />
            </a>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={confirmReject}
        title="Reject this downpayment?"
        message={
          payment
            ? `${payment.name}, ${formatPrice(payment.amount)}. The booking stays on your schedule. Message ${payment.name.split(" ")[0]} to sort it out, or cancel the booking.`
            : ""
        }
        confirmLabel="Reject payment"
        danger
        busy={busy}
        onClose={() => setConfirmReject(false)}
        onConfirm={reject}
      />
    </>
  );
}
