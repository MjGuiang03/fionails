// Outgoing messages: Telegram (to the nail tech) and email through Gmail (to clients). Server only.
// Each one is skipped quietly while its settings are missing, so the site works before they are set.
import nodemailer from "nodemailer";
import { optionalEnv } from "./env.js";

// The public address of the site, for links in messages. SITE_URL wins; on Vercel the production
// address is provided automatically; otherwise the address the request came in on is used.
export function siteUrl(fallbackOrigin = "") {
  if (optionalEnv("SITE_URL")) return optionalEnv("SITE_URL").replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return fallbackOrigin.replace(/\/$/, "");
}

export const escapeHtml = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

// TELEGRAM_BOT_TOKEN from @BotFather; TELEGRAM_CHAT_ID of the chat that receives the alerts.
export async function sendTelegram(text) {
  const token = optionalEnv("TELEGRAM_BOT_TOKEN");
  const chatId = optionalEnv("TELEGRAM_CHAT_ID");
  if (!token || !chatId) return false;
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Telegram answered ${response.status}: ${(await response.text()).slice(0, 200)}`);
  return true;
}

// GMAIL_USER and GMAIL_APP_PASSWORD (a Google "App password", not the normal Gmail password).
// Gmail can send to any address without a domain of your own, up to about 500 emails a day.
let transport = null;
function mailer() {
  if (!optionalEnv("GMAIL_USER") || !optionalEnv("GMAIL_APP_PASSWORD")) return null;
  transport ??= nodemailer.createTransport({
    service: "gmail",
    auth: { user: optionalEnv("GMAIL_USER"), pass: optionalEnv("GMAIL_APP_PASSWORD").replace(/\s+/g, "") },
  });
  return transport;
}

export async function sendEmail({ to, subject, text, html }) {
  const mail = mailer();
  if (!mail || !to) return false;
  await mail.sendMail({ from: { name: "Fionails", address: optionalEnv("GMAIL_USER") }, to, subject, text, html });
  return true;
}
