// Rate limits, per key (a client address) and across everyone. Server only. All methods are async.
// Counts live in MongoDB (the rate_limits collection), so every server copy shares them: Vercel runs
// many copies and restarts them often. If MongoDB cannot be reached, counts fall back to this
// process's memory until it can.

import { createHmac } from "node:crypto";
import { rateLimitRepo } from "./db/index.js";

const MAX_KEYS = 5000; // the in-memory fallback never holds more entries than this

// --- In-memory fallback ---
function memoryStore(windowMs) {
  const hits = new Map();
  const entry = (key) => {
    const now = Date.now();
    const found = hits.get(key);
    return !found || found.resetAt <= now ? { count: 0, resetAt: now + windowMs } : found;
  };
  const prune = () => {
    if (hits.size < MAX_KEYS) return;
    const now = Date.now();
    for (const [key, value] of hits) if (value.resetAt <= now) hits.delete(key);
    while (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value); // a flood of new addresses
  };
  return {
    count: (key) => entry(key).count,
    msLeft: (key) => entry(key).resetAt - Date.now(),
    hit(key) {
      prune();
      const current = entry(key);
      hits.set(key, { count: current.count + 1, resetAt: current.resetAt });
    },
    reset: (key) => hits.delete(key),
  };
}

let warned = false;
function fallBack(err) {
  if (!warned) console.error("[rate-limit] MongoDB unavailable, using memory:", err?.message ?? err);
  warned = true;
}

// Client addresses are never stored: the document id holds a keyed hash of the address instead,
// which cannot be turned back into it without ADMIN_SECRET.
const storedId = (name, key) =>
  `${name}:${createHmac("sha256", process.env.ADMIN_SECRET ?? "").update(String(key)).digest("base64url").slice(0, 22)}`;

// A fixed-window counter: up to max hits per key per windowMs. name keeps each limiter's keys apart.
export function createLimiter({ name, max, windowMs }) {
  const memory = memoryStore(windowMs);

  // { count, msLeft } for this key, from MongoDB or, failing that, from memory.
  async function read(key) {
    try {
      const live = await rateLimitRepo.get(storedId(name, key));
      return live ? { count: live.count, msLeft: live.resetAt.getTime() - Date.now() } : { count: 0, msLeft: windowMs };
    } catch (err) {
      fallBack(err);
      return { count: memory.count(key), msLeft: memory.msLeft(key) };
    }
  }

  return {
    // True when this key has used up its hits for the current window.
    async isBlocked(key) {
      return (await read(key)).count >= max;
    },
    async hit(key) {
      try {
        await rateLimitRepo.hit(storedId(name, key), windowMs);
      } catch (err) {
        fallBack(err);
        memory.hit(key);
      }
    },
    async reset(key) {
      memory.reset(key);
      try {
        await rateLimitRepo.remove(storedId(name, key));
      } catch (err) {
        fallBack(err);
      }
    },
    // Minutes until this key may try again (at least 1).
    async minutesLeft(key) {
      return Math.max(1, Math.ceil((await read(key)).msLeft / 60000));
    },
  };
}

// The client's address, for per-client limits.
// Headers like x-forwarded-for are written by the client unless a proxy in front of the app
// overwrites them, so they are only trusted when TRUST_PROXY=1 says such a proxy exists
// (Vercel, Render, Railway, Nginx, Cloudflare). The proxy appends the real address last, so read the last entry.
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
