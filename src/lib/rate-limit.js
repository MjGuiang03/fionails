// In-memory rate limits, per key (a client address) and across everyone. Server only.
// They reset when the server restarts; enough for one Node process on one machine.

const MAX_KEYS = 5000; // never hold more entries than this, however many addresses call

// A fixed-window counter: up to max hits per key per windowMs.
// Use one limiter per purpose (login failures, bookings); each keeps its own map.
export function createLimiter({ max, windowMs }) {
  const hits = new Map();

  function entry(key) {
    const now = Date.now();
    const found = hits.get(key);
    return !found || found.resetAt <= now ? { count: 0, resetAt: now + windowMs } : found;
  }

  function prune() {
    if (hits.size < MAX_KEYS) return;
    const now = Date.now();
    for (const [key, value] of hits) if (value.resetAt <= now) hits.delete(key);
    // Still full of live entries (a flood of new addresses): drop the oldest.
    while (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value);
  }

  return {
    // True when this key has used up its hits for the current window.
    isBlocked(key) {
      return entry(key).count >= max;
    },
    hit(key) {
      prune();
      const current = entry(key);
      hits.set(key, { count: current.count + 1, resetAt: current.resetAt });
    },
    reset(key) {
      hits.delete(key);
    },
    // Minutes until this key may try again (at least 1).
    minutesLeft(key) {
      return Math.max(1, Math.ceil((entry(key).resetAt - Date.now()) / 60000));
    },
  };
}

// The client's address, for per-client limits.
// Headers like x-forwarded-for are written by the client unless a proxy in front of the app
// overwrites them, so they are only trusted when TRUST_PROXY=1 says such a proxy exists
// (Render, Railway, Nginx, Cloudflare). The proxy appends the real address last, so read the last entry.
// Returns null when the address is unknown (no trusted proxy): callers then skip per-client limits
// and rely on their overall limits, so one shared key never throttles every visitor at once.
export function clientKey(request) {
  if (process.env.TRUST_PROXY !== "1") return null;
  const forwarded = request.headers.get("x-forwarded-for");
  const last = forwarded?.split(",").map((part) => part.trim()).filter(Boolean).pop();
  return last || request.headers.get("x-real-ip") || null;
}

// Key used for limits that count every client together.
export const EVERYONE = "*";
