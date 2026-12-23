// A random id for one attempt at sending something, so the server can tell a repeat from a new request.
// Uses crypto.randomUUID where the browser has it, and random bytes otherwise.
export function newRequestId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
