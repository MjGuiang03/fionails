// Admin session: a signed cookie "<expiry>.<version>.<hmac>". Server only.
// The signature also covers the admin email and password, so changing either in .env.local
// ends every session. "Log out on all devices" raises the stored version, which does the same.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { authRepo } from "./db/index.js";
import { verifyPassword } from "./password.js";
import { ADMIN_COOKIE, ADMIN_SESSION_DAYS } from "../config/constants.js";
import { unauthorized } from "./http-error.js";

function secret() {
  const value = process.env.ADMIN_SECRET;
  if (!value || value.length < 16) {
    throw new Error("ADMIN_SECRET is missing or too short. Set it in .env.local (see .env.example).");
  }
  return value;
}

const sign = (payload) => createHmac("sha256", secret()).update(payload).digest("hex");

// A one-way fingerprint of the current login; the cookie never holds the password itself.
// Uses the password set in Settings when there is one, else the one in .env.local.
const loginFingerprint = (passwordHash) =>
  createHash("sha256")
    .update(`${process.env.ADMIN_EMAIL?.trim().toLowerCase()}\n${passwordHash ?? process.env.ADMIN_PASSWORD}`)
    .digest("hex");
const sessionPayload = (expires, version, passwordHash) => `${expires}.${version}.${loginFingerprint(passwordHash)}`;

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

// Email is matched without case or outer spaces; the password must match exactly.
// A password set in Settings (stored as a hash) replaces ADMIN_PASSWORD from .env.local;
// `npm run reset-password` removes it so the .env.local one works again.
export async function checkLogin(email, password) {
  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedEmail || !expectedPassword) {
    throw new Error("ADMIN_EMAIL or ADMIN_PASSWORD is missing. Set them in .env.local (see .env.example).");
  }
  if (typeof email !== "string" || typeof password !== "string") return false;
  const emailOk = safeEqual(email.trim().toLowerCase(), expectedEmail.trim().toLowerCase());
  const storedHash = await authRepo.passwordHash();
  const passwordOk = storedHash ? verifyPassword(password, storedHash) : safeEqual(password, expectedPassword);
  return emailOk && passwordOk;
}

export async function createSessionCookie() {
  const maxAge = ADMIN_SESSION_DAYS * 24 * 60 * 60;
  const expires = String(Date.now() + maxAge * 1000);
  const { sessionVersion: version, passwordHash } = await authRepo.get();
  return {
    name: ADMIN_COOKIE,
    value: `${expires}.${version}.${sign(sessionPayload(expires, version, passwordHash))}`,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function isValidSession(token) {
  if (!token) return false;
  const [expires, version, signature] = token.split(".");
  if (!expires || !version || !signature || Number(expires) < Date.now()) return false;
  const auth = await authRepo.get();
  if (version !== String(auth.sessionVersion)) return false;
  return safeEqual(signature, sign(sessionPayload(expires, version, auth.passwordHash)));
}

export async function isAdmin() {
  const store = await cookies();
  return isValidSession(store.get(ADMIN_COOKIE)?.value);
}

// Call at the top of every admin route handler.
export async function requireAdmin() {
  if (!(await isAdmin())) throw unauthorized();
}
