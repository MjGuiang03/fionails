"use client";

import { useEffect, useState } from "react";
import { BOOKING_STATUS, LOCATIONS, NAIL_TYPES, PAYMENT_STATUS, labelFor } from "@/config/constants";
import { formatDateLong, formatTime } from "@/lib/dates";
import { formatPrice } from "@/lib/money";
import { SocialLinks } from "@/features/settings/components/social-links";
import { FeedbackForm, Stars } from "@/features/feedback/components/feedback-form";
import { markThanked, rememberBooking } from "../my-bookings";

const STATUS_TEXT = {
  [BOOKING_STATUS.BOOKED]: { title: "You're booked", tone: "bg-rose-soft text-rose-dark" },
  [BOOKING_STATUS.DONE]: { title: "Your nails are done", tone: "bg-[#e7f3ec] text-ok" },
  [BOOKING_STATUS.CANCELLED]: { title: "This booking was cancelled", tone: "bg-tile text-muted" },
};

const PAYMENT_TEXT = {
  [PAYMENT_STATUS.PENDING]: "Sent. Fionails is checking it.",
  [PAYMENT_STATUS.VERIFIED]: "Received. Thank you!",
  [PAYMENT_STATUS.REJECTED]: "Fionails couldn't confirm it. Please message Fionails.",
};

// A client's own booking: status, details, downpayment check, and feedback once finished.
export function MyBookingView({ booking: initial, socials }) {
  const [booking, setBooking] = useState(initial);
  const status = STATUS_TEXT[booking.status] ?? STATUS_TEXT[BOOKING_STATUS.BOOKED];
  const done = booking.status === BOOKING_STATUS.DONE;

  useEffect(() => {
    rememberBooking(booking.token); // opening the link on a new phone still gets the thank-you later
    if (done) markThanked(booking.token); // the thank-you is on this page already
  }, [booking.token, done]);

  const rows = [
    ["Design", [booking.designName, booking.colorName].filter(Boolean).join(", ")],
    ["Date", formatDateLong(booking.date)],
    ["Time", formatTime(booking.time)],
    ["Nails", labelFor(NAIL_TYPES, booking.nailType)],
    ["Where", labelFor(LOCATIONS, booking.location)],
    ...(booking.price != null ? [["Price", formatPrice(booking.price)]] : []),
    ...(booking.payment
      ? [["Downpayment", `${formatPrice(booking.payment.amount)} · ${PAYMENT_TEXT[booking.payment.status]}`]]
      : []),
  ];

  return (
    <main className="min-h-[100svh] bg-tile px-4 py-6 sm:py-12">
      <div className="mx-auto max-w-xl space-y-4">
        <a href="/" className="inline-block font-title text-[26px] font-[575] tracking-[-0.03em]">
          fionails
        </a>

        <section className="rounded-[24px] bg-white p-5 sm:p-7">
          <p className={`inline-block rounded-full px-3 py-1 text-[14px] font-semibold ${status.tone}`}>{status.title}</p>
          <h1 className="mt-3 text-[clamp(1.75rem,5vw,2.25rem)]">
            {done ? `Thank you, ${booking.name.split(" ")[0]}!` : `Hi ${booking.name.split(" ")[0]}`}
          </h1>
          {done && <p className="mt-1 text-muted">Thank you for choosing Fionails. We hope you love your new set.</p>}

          <dl className="mt-5 divide-y divide-line/70 rounded-2xl bg-tile px-4">
            {rows.map(([term, detail]) => (
              <div key={term} className="flex justify-between gap-4 py-2.5 text-[15px]">
                <dt className="text-muted">{term}</dt>
                <dd className="text-right font-semibold">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        {done && (
          <section className="rounded-[24px] bg-white p-5 sm:p-7">
            <h2 className="text-[22px]">Your feedback</h2>
            {booking.feedback ? (
              <div className="mt-3 space-y-2">
                <Stars rating={booking.feedback.rating} />
                {booking.feedback.comment && <p className="text-[16px]">&ldquo;{booking.feedback.comment}&rdquo;</p>}
                <p className="text-[14px] text-muted">Thank you. It helps Fionails get better with every set.</p>
              </div>
            ) : (
              <div className="mt-3">
                <FeedbackForm token={booking.token} onSent={setBooking} />
              </div>
            )}
          </section>
        )}

        <section className="rounded-[24px] bg-white p-5 sm:p-7">
          <h2 className="text-[22px]">Questions or changes?</h2>
          <p className="mt-1 mb-3 text-[15px] text-muted">Message Fionails on any of these.</p>
          <SocialLinks socials={socials} />
        </section>
      </div>
    </main>
  );
}
