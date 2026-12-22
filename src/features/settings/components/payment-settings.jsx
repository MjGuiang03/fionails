"use client";

import { useId, useState } from "react";
import { Field } from "@/components/ui/field";
import { resizeImageFile } from "@/lib/image";
import { PLACEHOLDER_QR } from "@/config/constants";

// Downpayment details clients see in the booking form: amount, app, number, account name, QR picture.
// value.qr is the saved QR URL, a new upload as a data URL, or "" for none.
export function PaymentSettings({ value, onChange, errors }) {
  const qrInputId = useId();
  const [qrError, setQrError] = useState("");
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value });

  async function chooseQr(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setQrError("");
      // Keep QR codes sharp: PNG-sized and not shrunk much.
      onChange({ ...value, qr: await resizeImageFile(file, 900, 0.92) });
    } catch (err) {
      setQrError(err.message);
    }
  }

  const off = !(Number(value.amount) > 0);

  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold">Downpayment</legend>
      <p className="mt-1 mb-4 text-[14px] text-muted">
        Clients pay this to hold their time and upload a screenshot. You check it on the Payments page. Set 0 to turn the
        downpayment off.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field
          compact
          label="Amount (₱)"
          type="number"
          inputMode="decimal"
          min={0}
          value={value.amount}
          onChange={set("amount")}
          error={errors["payment.amount"]}
        />
        <Field compact label="Payment app" placeholder="GCash" value={value.method} onChange={set("method")} error={errors["payment.method"]} disabled={off} />
        <Field
          compact
          label="Number"
          inputMode="tel"
          placeholder="09XX XXX XXXX"
          value={value.number}
          onChange={set("number")}
          error={errors["payment.number"]}
          disabled={off}
        />
        <Field compact label="Account name" placeholder="Name on the account" value={value.accountName} onChange={set("accountName")} disabled={off} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {value.qr ? (
          <img src={value.qr} alt="Payment QR code" className="size-28 rounded-xl bg-tile object-contain p-1 ring-1 ring-line" />
        ) : (
          <span className="grid size-28 place-items-center rounded-xl border border-dashed border-line text-center text-[13px] text-muted">
            No QR yet
          </span>
        )}
        <div className="flex flex-col items-start gap-2">
          <label
            htmlFor={qrInputId}
            className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-tile px-4 text-[15px] font-medium hover:bg-[#e8e8ed] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose"
          >
            {value.qr ? "Change QR picture" : "Upload QR picture"}
            <input id={qrInputId} type="file" accept="image/*" onChange={chooseQr} className="sr-only" />
          </label>
          {value.qr && (
            <button type="button" onClick={() => onChange({ ...value, qr: "" })} className="px-1 text-[14px] text-[#b3261e] hover:underline">
              Remove QR
            </button>
          )}
          {value.qr === PLACEHOLDER_QR ? (
            <p className="max-w-xs text-[13px] font-medium text-[#8a5a00]">
              This is a sample picture. Upload your real QR before clients pay.
            </p>
          ) : (
            <p className="max-w-xs text-[13px] text-muted">Save the QR from your payment app as a picture, then upload it here.</p>
          )}
        </div>
      </div>
      {(qrError || errors["payment.qr"]) && <p className="mt-2 text-[14px] text-[#b3261e]">{qrError || errors["payment.qr"]}</p>}
    </fieldset>
  );
}
