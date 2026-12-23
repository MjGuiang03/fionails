"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { api } from "@/lib/api-client";
import { newRequestId } from "@/lib/request-id";
import { addDays, firstBookingDate, formatDate, formatTime, isPast, todayISO } from "@/lib/dates";
import { BOOKING_WINDOW_DAYS, LOCATIONS, NAIL_TYPES } from "@/config/constants";
import {
  ADDRESS_MAX,
  EMAIL_MAX,
  NAME_MAX,
  cleanAddressInput,
  cleanNameInput,
  cleanPhoneInput,
  needsDownpayment,
  validateBookingInput,
} from "../booking.validation";
import { DownpaymentStep } from "@/features/payments/components/downpayment-step";
import { useAvailability } from "../use-availability";
import { formatPrice } from "@/lib/money";
import { canPickColor } from "@/features/designs/design-colors";
import { ColorPicker } from "./color-picker";
import { DesignPicker } from "./design-picker";
import { TimeSlotPicker } from "./time-slot-picker";

const EMPTY = {
  designId: "",
  colorId: "",
  nailType: "",
  location: "",
  address: "",
  date: "",
  time: "",
  name: "",
  phone: "",
  email: "",
  paymentProof: "",
};

export function BookingModal({ open, preset, designs, payment, onClose, onBooked }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);
  const requestIdRef = useRef(null); // id of the booking attempt whose answer has not come back yet

  const today = open ? todayISO() : "";
  const firstDay = open ? firstBookingDate() : ""; // no same-day bookings
  const { taken, slots, loading, refresh } = useAvailability({
    from: form.date,
    days: 1,
    enabled: open && Boolean(form.date),
  });

  // Fill the form when the modal opens, keeping what the client typed before.
  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError("");
    setForm((prev) => {
      const available = (id) => designs.some((d) => d.id === id && d.available);
      const designId = available(preset?.designId) ? preset.designId : available(prev.designId) ? prev.designId : "";
      const chosen = designs.find((d) => d.id === designId);
      // No same-day bookings: a date kept from an earlier visit may now be today or past.
      const first = firstBookingDate();
      let date = first;
      let time = "";
      if (preset?.date >= first) [date, time] = [preset.date, preset.time || ""];
      else if (!preset?.date && prev.date >= first) [date, time] = [prev.date, prev.time];
      return {
        ...prev,
        designId,
        colorId: canPickColor(chosen, preset?.colorId)
          ? preset.colorId
          : canPickColor(chosen, prev.colorId)
            ? prev.colorId
            : "",
        date,
        time,
      };
    });
  }, [open, preset, designs]);

  const set = (field) => (value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "date" ? { time: "" } : {}),
      ...(field === "designId" ? { colorId: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  async function submit(event) {
    event.preventDefault();
    setFormError("");
    const { errors: found } = validateBookingInput(form, {
      slots: slots.length ? slots : [form.time],
      design: designs.find((d) => d.id === form.designId),
      payment,
    });
    if (form.date && form.date < firstBookingDate()) found.date = "Same-day bookings are closed. Choose tomorrow or a later date.";
    if (form.date && form.time && isPast(form.date, form.time)) found.time = "That time has passed. Choose a later one.";
    if (Object.keys(found).length) {
      setErrors(found);
      setFormError("Please check the highlighted fields.");
      requestAnimationFrame(() => formRef.current?.querySelector("[aria-invalid=true], fieldset [class*='b3261e']")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    setSubmitting(true);
    // The same id is sent again after a timeout or a lost answer, so the server never books twice.
    requestIdRef.current ??= newRequestId();
    try {
      const { booking } = await api("/api/bookings", {
        method: "POST",
        body: { ...form, requestId: requestIdRef.current },
        timeoutMs: 60000, // the payment screenshot can take a while on a weak signal
      });
      requestIdRef.current = null;
      onBooked(booking);
      setForm((prev) => ({ ...EMPTY, name: prev.name, phone: prev.phone, email: prev.email }));
    } catch (err) {
      // The server answered (status above 0), so this attempt is over: the next send is a new one.
      if (err.status) requestIdRef.current = null;
      if (err.status === 409) {
        setErrors({ time: err.message });
        setForm((prev) => ({ ...prev, time: "" }));
        refresh();
      } else {
        setErrors(err.fields);
      }
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const design = designs.find((d) => d.id === form.designId);
  const color = design?.colors?.find((c) => c.id === form.colorId);
  const summary = [
    design && [design.name, color?.name].filter(Boolean).join(", "),
    formatPrice(design?.price),
    form.date && formatDate(form.date),
    form.time && formatTime(form.time),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      compact
      title="Book your nails"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 text-[14px] leading-snug text-muted" aria-live="polite">
            {formError ? <span className="text-[#b3261e]">{formError}</span> : summary || "Nothing chosen yet"}
          </p>
          <Button type="submit" form="booking-form" disabled={submitting}>
            {submitting ? "Booking…" : "Book"}
          </Button>
        </div>
      }
    >
      <form id="booking-form" ref={formRef} onSubmit={submit} noValidate className="space-y-6 pt-3">
        <DesignPicker designs={designs} value={form.designId} onChange={set("designId")} error={errors.designId} />

        <ColorPicker design={design} value={form.colorId} onChange={set("colorId")} error={errors.colorId} compact />

        <SegmentedControl
          legend="Your nails"
          name="nailType"
          options={NAIL_TYPES}
          value={form.nailType}
          onChange={set("nailType")}
          error={errors.nailType}
        />
        <SegmentedControl
          legend="Where"
          name="location"
          options={LOCATIONS}
          value={form.location}
          onChange={set("location")}
          error={errors.location}
        />

        {form.location === "home-service" && (
          <Field
            compact
            label="Your address"
            placeholder="Street, barangay, city, landmark"
            maxLength={ADDRESS_MAX}
            value={form.address}
            onChange={(e) => set("address")(cleanAddressInput(e.target.value))}
            error={errors.address}
            autoComplete="street-address"
          />
        )}

        <div className="sm:max-w-[14rem]">
          <Field
            compact
            label="Date"
            type="date"
            min={firstDay}
            max={today && addDays(today, BOOKING_WINDOW_DAYS)}
            value={form.date}
            onChange={(e) => set("date")(e.target.value)}
            error={errors.date}
          />
        </div>
        {form.date && (
          <TimeSlotPicker
            date={form.date}
            slots={slots}
            taken={taken[form.date]}
            value={form.time}
            onChange={set("time")}
            loading={loading}
            error={errors.time}
          />
        )}

        <Field
          compact
          label="Name"
          maxLength={NAME_MAX}
          value={form.name}
          onChange={(e) => set("name")(cleanNameInput(e.target.value))}
          error={errors.name}
          autoComplete="name"
        />
        <Field
          compact
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          placeholder="09XXXXXXXXX"
          value={form.phone}
          onChange={(e) => set("phone")(cleanPhoneInput(e.target.value))}
          error={errors.phone}
          autoComplete="tel"
        />
        <Field
          compact
          label="Email (optional)"
          hint="We send your booking details and link here."
          type="email"
          inputMode="email"
          maxLength={EMAIL_MAX}
          placeholder="name@gmail.com"
          value={form.email}
          onChange={(e) => set("email")(e.target.value.replace(/\s/g, ""))}
          error={errors.email}
          autoComplete="email"
        />

        {needsDownpayment(payment) && (
          <DownpaymentStep
            payment={payment}
            value={form.paymentProof}
            onChange={set("paymentProof")}
            error={errors.paymentProof}
          />
        )}
        <p className="text-[13px] leading-snug text-muted">
          Your details are used only for this booking.{" "}
          <a href="/privacy" target="_blank" rel="noopener" className="text-rose underline-offset-2 hover:underline">
            Privacy notice
          </a>
        </p>
      </form>
    </Dialog>
  );
}
