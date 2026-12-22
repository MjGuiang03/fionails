"use client";

import { useId, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { formatPrice } from "@/lib/money";
import { resizeImageFile } from "@/lib/image";

// Phones save screenshots as PNG or JPEG. HEIC from iPhones is converted by the photo picker.
const ACCEPT = "image/png,image/jpeg,image/webp,image/heic,image/heif";
const MAX_FILE_MB = 15;

// Booking form step: pay the downpayment by QR or number, then upload the screenshot.
// value is the screenshot as a data URL ("" until chosen).
export function DownpaymentStep({ payment, value, onChange, error }) {
  const inputId = useId();
  const errorId = useId();
  const [readError, setReadError] = useState("");
  const [reading, setReading] = useState(false);

  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = ""; // choosing the same file again still triggers a change
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setReadError("Choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setReadError(`That image is over ${MAX_FILE_MB} MB. Choose a smaller screenshot.`);
      return;
    }
    setReading(true);
    setReadError("");
    try {
      onChange(await resizeImageFile(file, 1200, 0.85));
    } catch (err) {
      setReadError(err.message);
    } finally {
      setReading(false);
    }
  }

  const shownError = readError || error;

  return (
    <fieldset aria-describedby={shownError ? errorId : undefined} className="min-w-0">
      <legend className="mb-1 text-[15px] font-semibold">Downpayment</legend>
      <p className="mb-3 text-[14px] text-muted">
        Send {formatPrice(payment.amount)} to hold your time, then upload the screenshot. Fionails checks it and
        confirms.
      </p>

      <div className="flex flex-col items-center gap-3 rounded-2xl bg-tile p-4 text-center">
        {payment.qr && (
          <img
            src={payment.qr}
            alt={`${payment.method} QR code for paying Fionails`}
            className="size-44 shrink-0 rounded-xl bg-white object-contain p-1.5"
          />
        )}
        <div className="min-w-0 space-y-1.5">
          <p className="text-[14px] text-muted">
            {payment.method}
            {payment.accountName && <> · {payment.accountName}</>}
          </p>
          {payment.number && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-[20px] font-semibold tracking-wide tabular-nums">{payment.number}</span>
              <CopyButton text={payment.number.replace(/\s+/g, "")} label="Copy number" />
            </div>
          )}
          <p className="text-[14px]">
            Amount: <span className="font-semibold">{formatPrice(payment.amount)}</span>
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {value && <img src={value} alt="Your payment screenshot" className="h-16 w-12 rounded-lg object-cover ring-1 ring-line" />}
        <label
          htmlFor={inputId}
          className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[15px] font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose ${
            value ? "bg-tile text-ink hover:bg-[#e8e8ed]" : "bg-rose text-white hover:bg-rose-dark"
          }`}
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <path d="M10 13V4M6 7.5 10 3.5 14 7.5M4 13.5v1A2 2 0 0 0 6 16.5h8a2 2 0 0 0 2-2v-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {reading ? "Reading…" : value ? "Change screenshot" : "Upload screenshot"}
          <input
            id={inputId}
            type="file"
            accept={ACCEPT}
            onChange={choose}
            className="sr-only"
            aria-invalid={Boolean(shownError) || undefined}
          />
        </label>
        {value && <span className="text-[14px] text-ok">Screenshot added</span>}
      </div>
      {shownError && (
        <p id={errorId} className="mt-2 text-[14px] text-[#b3261e]">
          {shownError}
        </p>
      )}
    </fieldset>
  );
}
