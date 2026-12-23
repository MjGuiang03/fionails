// Browser-side fetch wrapper. Throws ApiError so components can show the server's message.
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields ?? {};
  }
}

// Requests give up after timeoutMs, so a weak signal never leaves a button spinning forever.
// Status 0 means the outcome is unknown: no answer came back (offline, dropped or too slow).
export const DEFAULT_TIMEOUT_MS = 20000;

export async function api(url, { method = "GET", body, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: controller.signal,
    });
  } catch {
    clearTimeout(timer);
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      throw new ApiError(0, "You're offline. Check your connection and try again.");
    }
    throw new ApiError(
      0,
      controller.signal.aborted
        ? "This is taking too long. Check your connection and try again."
        : "Can't reach the server. Check your connection and try again."
    );
  }
  clearTimeout(timer);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(response.status, data.error || `Request failed (${response.status}).`, data.fields);
  }
  return data;
}
