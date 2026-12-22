// Client feedback on finished appointments. Server only.
import { bookingRepo } from "@/lib/db";
import { BOOKING_STATUS } from "@/config/constants";
import { badRequest, conflict, notFound } from "@/lib/http-error";
import { isToken, toClientView } from "@/features/bookings/booking.service";
import { validateFeedbackInput } from "./feedback.validation";

// One feedback per finished booking, sent with the booking's private token.
export async function submitFeedback(token, input) {
  const booking = isToken(token) ? await bookingRepo.getByToken(token) : null;
  if (!booking) throw notFound("Booking not found.");
  if (booking.status !== BOOKING_STATUS.DONE) throw badRequest("You can leave feedback once your appointment is finished.");
  if (booking.feedback) throw conflict("Thanks, your feedback is already in.");
  const { data, errors } = validateFeedbackInput(input);
  if (Object.keys(errors).length) throw badRequest("Please check the highlighted fields.", errors);
  const saved = await bookingRepo.addFeedbackOnce(booking.id, { ...data, createdAt: new Date().toISOString() });
  if (!saved) throw conflict("Thanks, your feedback is already in.");
  return toClientView(saved);
}

// Newest first, with the average rating, for the admin Feedback page.
export async function listFeedback() {
  const items = (await bookingRepo.list({ hasFeedback: true }))
    .map((b) => ({
      id: b.id,
      name: b.name,
      designName: b.designName,
      colorName: b.colorName,
      date: b.date,
      time: b.time,
      rating: b.feedback.rating,
      comment: b.feedback.comment,
      createdAt: b.feedback.createdAt,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const average = items.length ? items.reduce((sum, f) => sum + f.rating, 0) / items.length : null;
  return { items, average, count: items.length };
}
