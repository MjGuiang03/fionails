// Password hashing for the admin password set in Settings. Server only.
// Stored as "scrypt$<salt>$<hash>" (hex). scrypt is slow on purpose, so a copied db.json
// cannot be turned back into the password quickly.
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { PASSWORD_MAX, PASSWORD_MIN } from "./password-rules.js";

const KEY_LENGTH = 64;

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password, stored) {
  const [kind, salt, hash] = String(stored).split("$");
  if (kind !== "scrypt" || !salt || !hash || typeof password !== "string") return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// Rules for a new password. Returns an error message, or "" when it is fine.
export function newPasswordProblem(password, email = "") {
  if (typeof password !== "string" || password.length < PASSWORD_MIN) {
    return `Use at least ${PASSWORD_MIN} characters.`;
  }
  if (password.length > PASSWORD_MAX) return `Use at most ${PASSWORD_MAX} characters.`;
  if (/^\d+$/.test(password)) return "Mix in some letters: numbers alone are easy to guess.";
  if (new Set(password).size < 4) return "Use more different characters.";
  if (email && password.toLowerCase().includes(email.split("@")[0].toLowerCase())) {
    return "Do not use your email name in the password.";
  }
  return "";
}
