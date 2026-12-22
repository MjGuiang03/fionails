import { handle, ok, readJson } from "@/lib/api-response";
import { submitFeedback } from "@/features/feedback/feedback.service";

// POST /api/my-bookings/<token>/feedback { rating: 1-5, comment }
export const POST = handle("api/my-bookings/feedback", async (request, { params }) => {
  const { token } = await params;
  return ok({ booking: await submitFeedback(token, await readJson(request)) }, 201);
});
