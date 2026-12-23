"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { BookingModal } from "./components/booking-modal";
import { SuccessModal } from "./components/success-modal";
import { firstAvailableColorId } from "@/features/designs/design-colors";
import { BookingNotices } from "./components/booking-notices";
import { rememberBooking } from "./my-bookings";

const BookingContext = createContext(null);

// Holds the Book modal and the thank-you modal for the whole landing page.
// Any client component can call useBooking().openBooking({ designId, colorId, date, time }).
// "look" is the design and color the visitor last chose in the swatch book, shared across sections.
export function BookingProvider({ designs, settings, children }) {
  const [preset, setPreset] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [version, setVersion] = useState(0);
  const firstBookable = designs.find((d) => d.available) ?? designs[0];
  const [look, setLook] = useState({ designId: firstBookable?.id ?? "", colorId: firstAvailableColorId(firstBookable) });

  const openBooking = useCallback((next = {}) => {
    setPreset(next);
    setBookingOpen(true);
  }, []);

  // A link to /?book=1 (from the not-found page, or anywhere else) opens the Book form right away.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("book")) return;
    params.delete("book");
    const rest = params.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${rest ? `?${rest}` : ""}${window.location.hash}`);
    openBooking();
  }, [openBooking]);

  const handleBooked = useCallback((booking) => {
    rememberBooking(booking.token); // lets this browser hear when the appointment is finished
    setBookingOpen(false);
    setConfirmed(booking);
    setVersion((v) => v + 1);
  }, []);

  const value = useMemo(
    () => ({ openBooking, designs, settings, availabilityVersion: version, look, setLook }),
    [openBooking, designs, settings, version, look]
  );

  return (
    <BookingContext.Provider value={value}>
      {children}
      <BookingModal
        open={bookingOpen}
        preset={preset}
        designs={designs}
        payment={settings.payment}
        onClose={() => setBookingOpen(false)}
        onBooked={handleBooked}
      />
      <SuccessModal booking={confirmed} socials={settings.socials} onClose={() => setConfirmed(null)} />
      <BookingNotices socials={settings.socials} paused={bookingOpen || Boolean(confirmed)} />
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking must be used inside <BookingProvider>.");
  return context;
}
