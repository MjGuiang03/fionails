"use client";

import { useCallback, useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { formatDateLong, formatTime } from "@/lib/dates";
import { SocialLinks } from "@/features/settings/components/social-links";
import { FeedbackForm } from "@/features/feedback/components/feedback-form";
import {
  markConfirmSeen,
  markThanked,
  myBookingTokens,
  wasConfirmSeen,
  wasThanked,
} from "@/features/bookings/my-bookings";

const CHECK_EVERY_MS = 60_000;

// Checks the bookings made in this browser and tells the client, once each:
//   "You're booked"       when the nail tech verifies the downpayment (the booking is confirmed)
//   "Your nails are done" when the nail tech marks it finished, with a feedback form
// Shown on the next visit, or within a minute while the page is open. One check serves both.
export function BookingNotices({ socials, paused = false }) {
  const [notice, setNotice] = useState(null); // { kind: "confirmed" | "finished", booking }

  const check = useCallback(async () => {
    const tokens = myBookingTokens();
    if (!tokens.length || document.visibilityState !== "visible") return;
    try {
      const { bookings } = await api(`/api/my-bookings?tokens=${tokens.join(",")}`);
      const finished = bookings.find((b) => b.status === "done" && !wasThanked(b.token));
      const confirmed = bookings.find(
        (b) => b.status === "booked" && b.payment?.status === "verified" && !wasConfirmSeen(b.token)
      );
      const next = finished ? { kind: "finished", booking: finished } : confirmed ? { kind: "confirmed", booking: confirmed } : null;
      if (next) setNotice((current) => current ?? next);
    } catch {
      // Offline or server busy: try again on the next round.
    }
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [check, paused]);

  // Runs for the buttons and again for the dialog's own close event, so it must be safe twice.
  function close() {
    if (!notice) return;
    markConfirmSeen(notice.booking.token); // a finished booking needs no "confirmed" window later
    if (notice.kind === "finished") markThanked(notice.booking.token);
    setNotice(null);
  }

  const open = Boolean(notice) && !paused;
  if (notice?.kind === "finished") {
    return <FinishedDialog key={notice.booking.token} open={open} booking={notice.booking} socials={socials} onClose={close} />;
  }
  return <ConfirmedDialog open={open} booking={notice?.booking} socials={socials} onClose={close} />;
}

function ConfirmedDialog({ open, booking, socials, onClose }) {
  const firstName = booking?.name?.split(" ")[0];
  const look = booking ? [booking.designName, booking.colorName].filter(Boolean).join(" in ") : "";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="md"
      title={booking ? `You're booked, ${firstName}!` : ""}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {booking && (
            <a href={`/my-booking/${booking.token}`} className="text-[15px] text-rose hover:underline">
              See your booking
            </a>
          )}
          <Button onClick={onClose}>Got it</Button>
        </div>
      }
    >
      {booking && (
        <div className="space-y-5 pt-1">
          <p className="text-[17px] leading-snug text-muted">
            Thank you! Fionails checked your downpayment and your time is now confirmed.
          </p>
          <div className="rounded-2xl bg-rose-soft px-4 py-3">
            <p className="text-[17px] font-semibold">
              {formatDateLong(booking.date)}, {formatTime(booking.time)}
            </p>
            {look && <p className="mt-0.5 text-[15px] text-muted">{look}</p>}
          </div>
          <div>
            <h3 className="font-sans text-[17px] font-semibold tracking-normal">Need to change something?</h3>
            <p className="mt-1 mb-3 text-[15px] text-muted">Message Fionails on social media.</p>
            <SocialLinks socials={socials} />
          </div>
        </div>
      )}
    </Dialog>
  );
}

function FinishedDialog({ open, booking, socials, onClose }) {
  const [sent, setSent] = useState(false);
  const firstName = booking.name?.split(" ")[0];
  const look = [booking.designName, booking.colorName].filter(Boolean).join(" in ");
  const done = sent || booking.feedback;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="md"
      title={`Your nails are done, ${firstName}!`}
      footer={
        done ? (
          <div className="flex justify-end">
            <Button onClick={onClose}>Done</Button>
          </div>
        ) : null
      }
    >
      <div className="space-y-6 pt-1">
        <p className="text-[17px] leading-snug text-muted">Thank you for choosing Fionails. We hope you love your {look}.</p>

        {done ? (
          <p className="rounded-2xl bg-rose-soft px-4 py-3 text-[16px] text-ink">
            Thank you for your feedback. It helps Fionails get better with every set.
          </p>
        ) : (
          <>
            <FeedbackForm token={booking.token} onSent={() => setSent(true)} />
            <button type="button" onClick={onClose} className="text-[14px] text-muted hover:text-ink hover:underline">
              Maybe later
            </button>
          </>
        )}

        <div>
          <h3 className="font-sans text-[17px] font-semibold tracking-normal">Book your next set</h3>
          <p className="mt-1 mb-3 text-[15px] text-muted">Follow Fionails for new designs and open times.</p>
          <SocialLinks socials={socials} />
        </div>
      </div>
    </Dialog>
  );
}
