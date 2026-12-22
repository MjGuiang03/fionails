"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { api } from "@/lib/api-client";
import { addDays, firstBookingDate, formatDate, formatTime, isPast, todayISO } from "@/lib/dates";
import { BOOKING_WINDOW_DAYS, LOCATIONS, NAIL_TYPES } from "@/config/constants";
import {
  ADDRESS_MAX,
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
  paymentProof: "",
};

export function BookingModal({ open, preset, designs, payment, onClose, onBooked }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);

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
    try {
      const { booking } = await api("/api/bookings", { method: "POST", body: form });
      onBooked(booking);
      setForm((prev) => ({ ...EMPTY, name: prev.name, phone: prev.phone }));
    } catch (err) {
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

        {needsDownpayment(payment) && (
          <DownpaymentStep
            payment={payment}
            value={form.paymentProof}
            onChange={set("paymentProof")}
            error={errors.paymentProof}
          />
        )}
      </form>
    </Dialog>
  );
}
