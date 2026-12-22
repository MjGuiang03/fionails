"use client";

import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SocialLinks } from "@/features/settings/components/social-links";
import { formatDateLong, formatTime } from "@/lib/dates";
import { LOCATIONS, NAIL_TYPES, labelFor } from "@/config/constants";
import { formatPrice } from "@/lib/money";
import { CopyButton } from "@/components/ui/copy-button";
import { bookingLink } from "../my-bookings";

// Shown after a booking is saved: thanks, the booking summary, and where to follow for updates.
export function SuccessModal({ booking, socials, onClose }) {
  const firstName = booking?.name?.split(" ")[0];
  return (
    <Dialog
      open={Boolean(booking)}
      onClose={onClose}
      size="md"
      title={booking ? `Thank you, ${firstName}!` : ""}
      footer={
        <div className="flex justify-end">
          <Button onClick={onClose} size="lg">
            Done
          </Button>
        </div>
      }
    >
      {booking && (
        <div className="space-y-7 pt-1">
          <p className="text-[19px] leading-snug text-muted">
            Your time is saved. Thank you for choosing Fionails. We can&rsquo;t wait to do your nails.
          </p>

          <dl className="divide-y divide-line/70 rounded-2xl bg-tile px-5">
            {[
              ["Design", booking.designName],
              ...(booking.colorName ? [["Color", booking.colorName]] : []),
              ["Date", formatDateLong(booking.date)],
              ["Time", formatTime(booking.time)],
              ["Nails", labelFor(NAIL_TYPES, booking.nailType)],
              ["Where", labelFor(LOCATIONS, booking.location)],
              ...(booking.price != null ? [["Price", formatPrice(booking.price)]] : []),
              ...(booking.payment ? [["Downpayment", `${formatPrice(booking.payment.amount)} · being checked`]] : []),
            ].map(([term, detail]) => (
              <div key={term} className="flex justify-between gap-4 py-3">
                <dt className="text-muted">{term}</dt>
                <dd className="text-right font-semibold">{detail}</dd>
              </div>
            ))}
          </dl>

          {booking.token && (
            <div>
              <h3 className="font-sans text-[19px] font-semibold tracking-normal">Your booking link</h3>
              <p className="mt-1 mb-3 text-muted">
                Save it to see your payment and booking status, and to leave feedback after your appointment.
              </p>
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-tile p-2 pl-4">
                <span className="min-w-0 flex-1 truncate text-[14px]">{bookingLink(booking.token)}</span>
                <CopyButton text={bookingLink(booking.token)} label="Copy link" />
              </div>
            </div>
          )}

          <div>
            <h3 className="font-sans text-[19px] font-semibold tracking-normal">Stay in touch</h3>
            <p className="mt-1 mb-4 text-muted">
              Follow or message Fionails for updates about your appointment.
            </p>
            <SocialLinks socials={socials} />
          </div>
        </div>
      )}
    </Dialog>
  );
}
