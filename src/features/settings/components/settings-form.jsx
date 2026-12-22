"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SOCIAL_NETWORKS } from "@/config/constants";
import { useAdminApi } from "@/features/admin/use-admin-api";
import { TimeSlotsEditor } from "./time-slots-editor";
import { PaymentSettings } from "./payment-settings";

const PAYMENT_KEYS = ["amount", "method", "number", "accountName", "qr"];
const paymentForm = (p) => ({ amount: String(p?.amount ?? 0), method: p?.method ?? "", number: p?.number ?? "", accountName: p?.accountName ?? "", qr: p?.qr ?? "" });

// Time slots, downpayment details, and social links (shown after booking).
export function SettingsForm({ settings, onSettingsChange, notify }) {
  const call = useAdminApi();
  const [socials, setSocials] = useState(settings.socials);
  const [slots, setSlots] = useState(settings.slots);
  const [payment, setPayment] = useState(paymentForm(settings.payment));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const body = { socials, slots, payment: { ...payment, amount: payment.amount === "" ? 0 : Number(payment.amount) } };
      const data = await call("/api/admin/settings", { method: "PUT", body });
      onSettingsChange(data.settings);
      setSlots(data.settings.slots);
      setPayment(paymentForm(data.settings.payment));
      notify("Settings saved.");
    } catch (err) {
      setErrors(err.fields ?? {});
      notify(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  const dirty =
    slots.join() !== settings.slots.join() ||
    PAYMENT_KEYS.some((k) => String(payment[k]) !== String(paymentForm(settings.payment)[k])) ||
    SOCIAL_NETWORKS.some(({ key }) => (socials[key] ?? "") !== (settings.socials[key] ?? ""));

  return (
    <section aria-labelledby="settings-title" className="admin-card p-4 sm:p-6">
      <h2 id="settings-title" className="text-[22px]">
        Settings
      </h2>
      <form onSubmit={submit} noValidate className="mt-4 space-y-8">
        <TimeSlotsEditor
          value={slots}
          onChange={(next) => {
            setSlots(next);
            setErrors((prev) => ({ ...prev, slots: undefined }));
          }}
          error={errors.slots}
        />
        <PaymentSettings value={payment} onChange={setPayment} errors={errors} />
        <fieldset>
          <legend className="font-semibold">Social links</legend>
          <p className="mt-1 mb-4 text-[15px] text-muted">
            Clients see these after they book. Leave one empty to hide it.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL_NETWORKS.map(({ key, label }) => (
              <Field
                key={key}
                label={label}
                type="url"
                inputMode="url"
                placeholder="https://"
                value={socials[key] ?? ""}
                onChange={(e) => setSocials((prev) => ({ ...prev, [key]: e.target.value }))}
                error={errors[`socials.${key}`]}
              />
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving || !dirty}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
          <p className="text-[14px] text-muted" aria-live="polite">
            {dirty ? "Not saved yet. Clients see the change after you save." : "All changes saved."}
          </p>
        </div>
      </form>
    </section>
  );
}
