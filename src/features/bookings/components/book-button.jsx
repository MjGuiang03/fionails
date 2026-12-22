"use client";

import { Button } from "@/components/ui/button";
import { useBooking } from "../booking-context";

// Opens the Book modal. Pass designId / date / time to fill the form in advance.
export function BookButton({ designId, colorId, date, time, children = "Book", ...buttonProps }) {
  const { openBooking } = useBooking();
  return (
    <Button {...buttonProps} onClick={() => openBooking({ designId, colorId, date, time })}>
      {children}
    </Button>
  );
}
