// Site settings: time slots, social links and downpayment details. Server only.
import { revalidatePath } from "next/cache";
import { settingsRepo } from "@/lib/db";
import { UPLOADS } from "@/lib/db/mongo";
import { MAX_PRICE, SOCIAL_NETWORKS } from "@/config/constants";
import { isTime } from "@/lib/dates";
import { badRequest } from "@/lib/http-error";
import { safeText } from "@/lib/text";
import { saveDataUrlImage } from "@/lib/uploads";

const text = (value, max) => safeText(String(value ?? ""), max);

export const getSettings = () => settingsRepo.get();

export async function updateSettings(input) {
  const patch = {};
  const errors = {};

  if (input?.slots !== undefined) {
    const slots = Array.isArray(input.slots) ? input.slots.map((s) => String(s).trim()) : [];
    const bad = slots.filter((s) => !isTime(s));
    if (!slots.length) errors.slots = "Add at least one time.";
    else if (bad.length) errors.slots = `Use 24-hour times like 14:00. Check: ${bad.join(", ")}`;
    else patch.slots = [...new Set(slots)].sort();
  }

  if (input?.socials !== undefined) {
    const socials = {};
    for (const { key, label } of SOCIAL_NETWORKS) {
      const url = String(input.socials?.[key] ?? "").trim();
      if (url && !/^https?:\/\/\S+$/.test(url)) errors[`socials.${key}`] = `${label} link must start with https://`;
      socials[key] = url;
    }
    patch.socials = socials;
  }

  if (input?.payment !== undefined) {
    const p = input.payment ?? {};
    const amount = p.amount === "" || p.amount == null ? 0 : Number(p.amount);
    const method = text(p.method, 30);
    const number = text(p.number, 30);
    // QR: a data URL is a new upload, "" removes it, anything else keeps the current one.
    const currentQr = (await settingsRepo.get()).payment?.qr ?? "";
    const newQr = typeof p.qr === "string" && p.qr.startsWith("data:") ? p.qr : null;
    const keepsQr = newQr !== null || (p.qr !== "" && Boolean(currentQr));

    if (!Number.isFinite(amount) || amount < 0 || amount > MAX_PRICE) {
      errors["payment.amount"] = "Enter an amount like 200, or 0 for no downpayment.";
    }
    if (amount > 0 && !method) errors["payment.method"] = "Name the payment app, for example GCash.";
    if (amount > 0 && !number && !keepsQr) errors["payment.number"] = "Add the number clients send to, or a QR code.";

    if (!Object.keys(errors).length) {
      const qr = newQr ? `/api/uploads/${await saveDataUrlImage(newQr, UPLOADS, "payment.qr")}` : p.qr === "" ? "" : currentQr;
      patch.payment = { amount, method, number, accountName: text(p.accountName, 60), qr };
    }
  }

  if (Object.keys(errors).length) throw badRequest("Please check the highlighted fields.", errors);
  const settings = await settingsRepo.update(patch);
  revalidatePath("/"); // the landing page shows the socials, times and downpayment details
  return settings;
}
