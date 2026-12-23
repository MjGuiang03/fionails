// Messages sent after a booking is saved (a Telegram alert to the nail tech and, when the client
// gave an email, her private booking link) and after the downpayment is verified. Server only.
// Failures are logged and never undo or block the booking.
import { LOCATIONS, NAIL_TYPES } from "@/config/constants";
import { formatDateLong, formatTime } from "@/lib/dates";
import { formatPrice } from "@/lib/money";
import { escapeHtml, sendEmail, sendTelegram, siteUrl } from "@/lib/notify";

const label = (list, value) => list.find((item) => item.value === value)?.label ?? value;

function details(booking) {
  return [
    ["Design", [booking.designName, booking.colorName].filter(Boolean).join(", ")],
    ["When", `${formatDateLong(booking.date)}, ${formatTime(booking.time)}`],
    ["Nails", label(NAIL_TYPES, booking.nailType)],
    ["Where", label(LOCATIONS, booking.location)],
    booking.address && ["Address", booking.address],
    booking.price != null && ["Price", formatPrice(booking.price)],
    booking.payment && ["Downpayment", `${formatPrice(booking.payment.amount)} sent, being checked`],
  ].filter(Boolean);
}

function tellNailTech(booking, site) {
  const lines = [
    "New booking",
    `${booking.name} · ${booking.phone}`,
    ...details(booking).map(([key, value]) => `${key}: ${value}`),
    booking.payment ? "Check the payment screenshot in admin." : "",
    `${site}/admin`,
  ];
  return sendTelegram(lines.filter(Boolean).join("\n"));
}

function confirmToClient(booking, site) {
  const first = booking.name.split(" ")[0];
  const link = `${site}/my-booking/${booking.token}`;
  const rows = details(booking);
  const text = [
    `Hi ${first},`,
    "",
    "Thank you for booking with Fionails. Here are your details:",
    "",
    ...rows.map(([key, value]) => `${key}: ${value}`),
    "",
    "Your booking link (keep it to check your booking and leave feedback after):",
    link,
    "",
    "Need to change something? Message Fionails on social media.",
  ].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1d1d1f;max-width:520px;line-height:1.5">
  <p style="font-size:22px;font-weight:bold;margin:0 0 4px">fionails</p>
  <p>Hi ${escapeHtml(first)},</p>
  <p>Thank you for booking with Fionails. Here are your details:</p>
  <table style="border-collapse:collapse;width:100%;font-size:15px">
    ${rows
      .map(
        ([key, value]) =>
          `<tr><td style="padding:6px 12px 6px 0;color:#6e6e73;white-space:nowrap;vertical-align:top">${escapeHtml(key)}</td><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`
      )
      .join("")}
  </table>
  <p style="margin:24px 0">
    <a href="${escapeHtml(link)}" style="background:#a8445e;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold">See your booking</a>
  </p>
  <p style="font-size:13px;color:#6e6e73">Keep this email: the link shows your booking status, and after your appointment you can leave feedback there. Need to change something? Message Fionails on social media.</p>
</div>`;
  return sendEmail({ to: booking.email, subject: `Your Fionails booking: ${formatDateLong(booking.date)}, ${formatTime(booking.time)}`, text, html });
}

function confirmedToClient(booking, site) {
  const first = booking.name.split(" ")[0];
  const link = `${site}/my-booking/${booking.token}`;
  const when = `${formatDateLong(booking.date)}, ${formatTime(booking.time)}`;
  const look = [booking.designName, booking.colorName].filter(Boolean).join(" in ");
  const text = [
    `Hi ${first},`,
    "",
    "Thank you! Fionails checked your downpayment, and your booking is confirmed.",
    "",
    `When: ${when}`,
    look && `Design: ${look}`,
    "",
    "Your booking link:",
    link,
    "",
    "See you soon! Need to change something? Message Fionails on social media.",
  ]
    .filter((line) => line !== false && line !== undefined)
    .join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1d1d1f;max-width:520px;line-height:1.5">
  <p style="font-size:22px;font-weight:bold;margin:0 0 4px">fionails</p>
  <p>Hi ${escapeHtml(first)},</p>
  <p>Thank you! Fionails checked your downpayment, and your booking is <strong>confirmed</strong>.</p>
  <p style="background:#f8ecef;border-radius:16px;padding:14px 16px;margin:16px 0">
    <strong>${escapeHtml(when)}</strong>${look ? `<br><span style="color:#6e6e73">${escapeHtml(look)}</span>` : ""}
  </p>
  <p style="margin:24px 0">
    <a href="${escapeHtml(link)}" style="background:#a8445e;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold">See your booking</a>
  </p>
  <p style="font-size:13px;color:#6e6e73">See you soon! Need to change something? Message Fionails on social media.</p>
</div>`;
  return sendEmail({ to: booking.email, subject: `Confirmed: your Fionails booking on ${when}`, text, html });
}

// After the nail tech verifies the downpayment. Email only: the site shows its own window.
export async function notifyBookingConfirmed(booking, origin) {
  if (!booking?.email) return;
  try {
    await confirmedToClient(booking, siteUrl(origin));
  } catch (err) {
    console.error("[notify] confirmation email failed:", err?.message ?? err);
  }
}

export async function notifyNewBooking(booking, origin) {
  const site = siteUrl(origin);
  const results = await Promise.allSettled([
    tellNailTech(booking, site),
    booking.email ? confirmToClient(booking, site) : Promise.resolve(false),
  ]);
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`[notify] ${index === 0 ? "telegram" : "email"} failed:`, result.reason?.message ?? result.reason);
    }
  });
}
