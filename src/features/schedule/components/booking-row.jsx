"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { BOOKING_STATUS, LOCATIONS, NAIL_TYPES, labelFor } from "@/config/constants";
import { formatPrice } from "@/lib/money";
import {
  PaymentBadge,
  PaymentReviewDialog,
  paymentFromBooking,
} from "@/features/payments/components/payment-review-dialog";
import { Stars } from "@/features/feedback/components/feedback-form";

const bookedOn = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

// One booked time in the nail tech's day. Click the top part to show or hide the full details.
// Finish / Cancel stay visible so the common actions never need an extra click.
// With a downpayment, "Check payment" opens the screenshot with Verify / Reject.
export function BookingRow({ booking, busy, onFinish, onCancel, onUndo, onPaymentStatus }) {
  const [open, setOpen] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const payment = paymentFromBooking(booking);
  const detailsId = useId();
  const done = booking.status === BOOKING_STATUS.DONE;
  const place = labelFor(LOCATIONS, booking.location);

  const details = [
    {
      label: "Design",
      value: (
        <>
          {booking.designName}
          {booking.colorName && (
            <>
              {", "}
              <span
                className="mx-0.5 inline-block size-3 rounded-full align-[-1px] ring-1 ring-inset ring-black/15"
                style={{ backgroundColor: booking.colorHex }}
                aria-hidden="true"
              />
              {booking.colorName}
            </>
          )}
        </>
      ),
    },
    { label: "Nails", value: labelFor(NAIL_TYPES, booking.nailType) },
    { label: "Where", value: place },
    booking.address && { label: "Address", value: booking.address },
    {
      label: "Mobile",
      value: (
        <a href={`tel:${booking.phone.replace(/[^\d+]/g, "")}`} className="text-rose hover:underline">
          {booking.phone}
        </a>
      ),
    },
    booking.email && {
      label: "Email",
      value: (
        <a href={`mailto:${booking.email}`} className="break-all text-rose hover:underline">
          {booking.email}
        </a>
      ),
    },
    booking.price != null && { label: "Price", value: formatPrice(booking.price) },
    booking.payment && {
      label: "Downpayment",
      value: (
        <span className="inline-flex flex-wrap items-center gap-2">
          {formatPrice(booking.payment.amount)} {booking.payment.method}
          <PaymentBadge status={booking.payment.status} />
          <a href="/admin/payments" className="text-rose hover:underline">
            Payments
          </a>
        </span>
      ),
    },
    booking.feedback && {
      label: "Feedback",
      value: (
        <span className="block">
          <Stars rating={booking.feedback.rating} size="size-4" />
          {booking.feedback.comment && <span className="mt-0.5 block">&ldquo;{booking.feedback.comment}&rdquo;</span>}
        </span>
      ),
    },
    booking.createdAt && { label: "Booked on", value: bookedOn(booking.createdAt) },
  ].filter(Boolean);

  return (
    <div className={`@container rounded-xl ${done ? "bg-tile ring-1 ring-line/70" : "bg-white shadow-[0_1px_3px_rgb(0_0_0/0.06)] ring-1 ring-line"}`}>
      <div className="flex flex-wrap items-center gap-2 p-2 pr-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={detailsId}
          className="flex min-w-0 flex-1 basis-56 items-center gap-3 rounded-lg p-1 text-left hover:bg-black/[0.03] focus-visible:outline-2 focus-visible:outline-rose"
        >
          <span className="block h-[40px] w-[58px] shrink-0 overflow-hidden rounded-lg bg-tile">
            <img src={booking.designImage} alt="" className={`size-full object-contain ${done ? "opacity-60" : ""}`} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-[16px] leading-tight font-semibold">
              <span className="truncate">{booking.name}</span>
              {done && (
                <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-ok">
                  <svg viewBox="0 0 20 20" className="size-3.5" aria-hidden="true">
                    <path d="M4.5 10.5 8.5 14.5 15.5 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Finished
                </span>
              )}
            </span>
            <span className="mt-0.5 flex items-center gap-2 text-[14px] text-muted">
              <span className="truncate">
                {booking.designName} · {place}
              </span>
              {booking.payment && booking.payment.status !== "verified" && <PaymentBadge status={booking.payment.status} />}
            </span>
          </span>
          <svg
            viewBox="0 0 20 20"
            className={`size-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          >
            <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sr-only">{open ? "Hide details" : "Show details"}</span>
        </button>

        <div className="flex shrink-0 flex-wrap gap-2">
          {payment && (
            <Button
              variant={payment.status === "pending" ? "outline" : "quiet"}
              size="sm"
              onClick={() => setReviewing(true)}
              disabled={busy}
            >
              {payment.status === "pending" ? "Check payment" : "Payment"}
            </Button>
          )}
          {done ? (
            <Button variant="quiet" size="sm" onClick={onUndo} disabled={busy}>
              Undo finish
            </Button>
          ) : (
            <>
              <Button variant="dark" size="sm" onClick={onFinish} disabled={busy}>
                Finish
              </Button>
              <Button variant="quiet" size="sm" onClick={onCancel} disabled={busy}>
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>

      <div id={detailsId} hidden={!open} className="border-t border-line/70 px-4 py-3">
        <dl className="grid gap-x-6 gap-y-2 text-[14px] @md:grid-cols-2">
          {details.map(({ label, value }) => (
            <div key={label} className="grid grid-cols-[5.5rem_1fr] gap-2">
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 break-words text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <PaymentReviewDialog
        payment={reviewing ? payment : null}
        busy={busy}
        onClose={() => setReviewing(false)}
        onSetStatus={async (status) => {
          await onPaymentStatus(status);
          setReviewing(false);
        }}
      />
    </div>
  );
}
