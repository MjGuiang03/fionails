// Shared constants. Keep imports relative (no "@/") so scripts/ can use this file too.

export const BOOKING_STATUS = Object.freeze({
  BOOKED: "booked",
  DONE: "done",
  CANCELLED: "cancelled",
});

// A time is no longer bookable when a booking for it has one of these statuses.
export const TAKEN_STATUSES = [BOOKING_STATUS.BOOKED, BOOKING_STATUS.DONE];

export const NAIL_TYPES = [
  { value: "natural", label: "Natural nails", hint: "On your own nails" },
  { value: "extension", label: "Extension", hint: "Adds length and shape" },
];

export const LOCATIONS = [
  { value: "home-service", label: "Home service", hint: "Fionails comes to you" },
  { value: "home-based", label: "Home based", hint: "You come to Fionails" },
];

export const DEFAULT_SLOTS = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"];
export const SLOT_LENGTH_HOURS = 2;

// How far ahead clients can book.
export const BOOKING_WINDOW_DAYS = 60;
// Most upcoming bookings one mobile number can hold at once (stops one person filling the schedule).
export const MAX_UPCOMING_PER_PHONE = 2;

// Placeholders until the nail tech saves her own links in admin.
export const DEFAULT_SOCIALS = {
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/",
  tiktok: "https://www.tiktok.com/",
};

export const SOCIAL_NETWORKS = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
];

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

// Downpayment. The client sends a screenshot of the payment; the nail tech checks it in admin.
export const PAYMENT_STATUS = Object.freeze({
  PENDING: "pending",
  VERIFIED: "verified",
  REJECTED: "rejected",
});
export const PAYMENT_STATUS_LABEL = { pending: "To check", verified: "Verified", rejected: "Rejected" };
// Placeholders until the nail tech saves her own in admin → Settings.
export const DEFAULT_PAYMENT = {
  amount: 200,
  method: "GCash",
  number: "0900 000 0000",
  accountName: "Fiona",
  qr: "/img/payment/qr-placeholder.svg",
};
// The sample QR picture above: marked "SAMPLE", not scannable. Admin shows a reminder while it's in use.
export const PLACEHOLDER_QR = DEFAULT_PAYMENT.qr;

// Feedback a client leaves after her appointment is finished.
export const FEEDBACK_MAX_LENGTH = 600;

// Prices are shown in this currency. Change both to switch (e.g. "USD" / "en-US").
export const CURRENCY = "PHP";
export const LOCALE = "en-PH";
export const MAX_PRICE = 100000;
export const MAX_COLORS_PER_DESIGN = 12;

export const ADMIN_COOKIE = "fionails_admin";
export const ADMIN_SESSION_DAYS = 7;

export const labelFor = (list, value) => list.find((item) => item.value === value)?.label ?? value;
