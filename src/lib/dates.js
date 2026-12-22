// Date helpers. Dates are "YYYY-MM-DD" strings and times are "HH:MM" strings, both in the shop's time zone.
// "Now" is always read in SHOP_TIME_ZONE, so the server (UTC on Vercel) and every browser agree on
// what "today" and "already past" mean, whatever their own clock is set to.
export const SHOP_TIME_ZONE = "Asia/Manila";

const shopClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: SHOP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// { date: "2026-12-22", time: "14:05" } for this moment in the shop's time zone.
export function shopNow() {
  const part = Object.fromEntries(shopClock.formatToParts(new Date()).map((p) => [p.type, p.value]));
  return { date: `${part.year}-${part.month}-${part.day}`, time: `${part.hour}:${part.minute}` };
}

const pad = (n) => String(n).padStart(2, "0");

export const toISODate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayISO = () => shopNow().date;

export const parseISODate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (iso, days) => {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
};

export const isISODate = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  toISODate(parseISODate(value)) === value;

export const isTime = (value) => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

// True once the shop's clock has reached this date and time. Plain string order works for these formats.
export const isPast = (date, time = "23:59") => {
  const now = shopNow();
  return `${date} ${time}` <= `${now.date} ${now.time}`;
};

export const formatTime = (time) => {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return m ? `${hour}:${pad(m)} ${suffix}` : `${hour} ${suffix}`;
};

export const formatDate = (iso, options = { weekday: "short", month: "short", day: "numeric" }) =>
  parseISODate(iso).toLocaleDateString("en-US", options);

export const formatDateLong = (iso) =>
  formatDate(iso, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Clients book from tomorrow on: no same-day bookings.
export const firstBookingDate = () => addDays(todayISO(), 1);
