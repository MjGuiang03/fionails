import { FEEDBACK_MAX_LENGTH } from "@/config/constants";
import { safeText } from "@/lib/text";

// Shared by the browser and the server. Rating 1-5 is required; the comment is optional.
export function validateFeedbackInput(input) {
  const rating = Number(input?.rating);
  const comment = safeText(input?.comment, FEEDBACK_MAX_LENGTH, { multiline: true });
  const errors = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Tap a star to rate your nails.";
  return { data: { rating, comment }, errors };
}
