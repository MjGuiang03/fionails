import { fail, handle, ok, readJson } from "@/lib/api-response";
import { createBooking, toClientView } from "@/features/bookings/booking.service";
import { EVERYONE, clientKey, createLimiter } from "@/lib/rate-limit";

const HOUR = 60 * 60 * 1000;
// Stops scripts from filling every open time or the disk with screenshots.
// A real client books once or twice; the shop gets a handful of bookings a day.
const perClient = createLimiter({ max: 4, windowMs: HOUR });
const overall = createLimiter({ max: 30, windowMs: HOUR });

// A client books a time. Returns 409 if the time was taken meanwhile.
// The reply carries the booking's private token so the browser can check on it later.
export const POST = handle("api/bookings", async (request) => {
  const key = clientKey(request);
  if ((key && perClient.isBlocked(key)) || overall.isBlocked(EVERYONE)) {
    return fail(429, "Too many bookings right now. Try again in a little while, or message Fionails.");
  }
  const booking = await createBooking(await readJson(request));
  if (key) perClient.hit(key);
  overall.hit(EVERYONE);
  return ok({ booking: toClientView(booking) }, 201);
});
