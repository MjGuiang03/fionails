// Browser only. Remembers the private tokens of bookings made in this browser, so the site
// can tell the client when her booking is confirmed and when her appointment is finished. No account needed.
const KEY = "fionails:bookings";
const SEEN_KEY = "fionails:thanked"; // tokens whose "your nails are done" window was already shown
const CONFIRMED_KEY = "fionails:confirmed"; // tokens whose "you're booked" window was already shown
const MAX = 20;

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((t) => typeof t === "string") : [];
  } catch {
    return [];
  }
}

function write(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list.slice(-MAX)));
  } catch {
    // Private mode or storage full: the private link still works.
  }
}

export const myBookingTokens = () => read(KEY);
export const rememberBooking = (token) => token && write(KEY, [...read(KEY).filter((t) => t !== token), token]);
export const wasThanked = (token) => read(SEEN_KEY).includes(token);
export const markThanked = (token) => token && write(SEEN_KEY, [...read(SEEN_KEY).filter((t) => t !== token), token]);
export const wasConfirmSeen = (token) => read(CONFIRMED_KEY).includes(token);
export const markConfirmSeen = (token) =>
  token && write(CONFIRMED_KEY, [...read(CONFIRMED_KEY).filter((t) => t !== token), token]);

export const bookingLink = (token) => `${window.location.origin}/my-booking/${token}`;
