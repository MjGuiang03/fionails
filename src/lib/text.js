// Server-side clean-up for every free-text field before it is stored.
// Data is stored as JSON (no SQL), and React escapes text when it shows it, so this is a second
// layer: stored text never carries markup or hidden control characters, even if it is later used
// somewhere that does not escape it (an email, a CSV export, a printed list).
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u2028-\u202E\u2066-\u2069]/g;
const CONTROL_AND_NEWLINES = /[\u0000-\u001F\u007F\u200B-\u200F\u2028-\u202E\u2066-\u2069]/g;

// Returns "" for anything that is not a string.
// multiline keeps line breaks (feedback comments, descriptions); otherwise they become spaces.
export function safeText(value, max, { multiline = false } = {}) {
  if (typeof value !== "string") return "";
  let text = value.normalize("NFC").replace(/\r\n?/g, "\n");
  text = multiline ? text.replace(CONTROL, "") : text.replace(/\n/g, " ").replace(CONTROL_AND_NEWLINES, "");
  return text.replace(/[<>]/g, "").trim().slice(0, max);
}
