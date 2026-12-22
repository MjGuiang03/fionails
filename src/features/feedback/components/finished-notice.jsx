"use client";

import { useCallback, useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { SocialLinks } from "@/features/settings/components/social-links";
import { markThanked, myBookingTokens, wasThanked } from "@/features/bookings/my-bookings";
import { FeedbackForm } from "./feedback-form";

const CHECK_EVERY_MS = 60_000;

// When the nail tech marks a booking made in this browser as finished, the client sees a thank-you
// here on her next visit (or within a minute if the page is open) and can leave feedback.
export function FinishedNotice({ socials, paused = false }) {
  const [booking, setBooking] = useState(null);
  const [sent, setSent] = useState(false);

  const check = useCallback(async () => {
    const tokens = myBookingTokens();
    if (!tokens.length || document.visibilityState !== "visible") return;
    try {
      const { bookings } = await api(`/api/my-bookings?tokens=${tokens.join(",")}`);
      const finished = bookings.find((b) => b.status === "done" && !wasThanked(b.token));
      if (finished) setBooking((current) => current ?? finished);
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

  // Runs for the Done button and again for the dialog's own close event, so it must be safe twice.
  function close() {
    if (!booking) return;
    markThanked(booking.token);
    setBooking(null);
    setSent(false);
  }

  const firstName = booking?.name?.split(" ")[0];
  const look = booking ? [booking.designName, booking.colorName].filter(Boolean).join(" in ") : "";

  return (
    <Dialog
      open={Boolean(booking) && !paused}
      onClose={close}
      size="md"
      title={booking ? `Your nails are done, ${firstName}!` : ""}
      footer={
        sent || booking?.feedback ? (
          <div className="flex justify-end">
            <Button onClick={close}>Done</Button>
          </div>
        ) : null
      }
    >
      {booking && (
        <div className="space-y-6 pt-1">
          <p className="text-[17px] leading-snug text-muted">
            Thank you for choosing Fionails. We hope you love your {look}.
          </p>

          {sent || booking.feedback ? (
            <p className="rounded-2xl bg-rose-soft px-4 py-3 text-[16px] text-ink">
              Thank you for your feedback. It helps Fionails get better with every set.
            </p>
          ) : (
            <>
              <FeedbackForm token={booking.token} onSent={() => setSent(true)} />
              <button type="button" onClick={close} className="text-[14px] text-muted hover:text-ink hover:underline">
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
      )}
    </Dialog>
  );
}
