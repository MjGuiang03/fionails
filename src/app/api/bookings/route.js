import { after } from "next/server";
import { fail, handle, ok, readJson } from "@/lib/api-response";
import { notifyNewBooking } from "@/features/bookings/booking-notifications";
import { createBooking, toClientView } from "@/features/bookings/booking.service";
import { EVERYONE, clientKey, createLimiter } from "@/lib/rate-limit";

const HOUR = 60 * 60 * 1000;
// Stops scripts from filling every open time or the disk with screenshots.
// A real client books once or twice; the shop gets a handful of bookings a day.
const perClient = createLimiter({ name: "booking-client", max: 4, windowMs: HOUR });
const overall = createLimiter({ name: "booking-all", max: 30, windowMs: HOUR });

// A client books a time. Returns 409 if the time was taken meanwhile.
// The reply carries the booking's private token so the browser can check on it later.
export const POST = handle("api/bookings", async (request) => {
  const key = clientKey(request);
  if ((key && (await perClient.isBlocked(key))) || (await overall.isBlocked(EVERYONE))) {
    return fail(429, "Too many bookings right now. Try again in a little while, or message Fionails.");
  }
  const { booking, repeated } = await createBooking(await readJson(request));
  // A repeated send of a booking that is already saved: answer again, count and notify once only.
  if (repeated) return ok({ booking: toClientView(booking) });
  await Promise.all([key && perClient.hit(key), overall.hit(EVERYONE)]);
  // Telegram alert and email confirmation run after the reply, so the client never waits for them.
  after(() => notifyNewBooking(booking, request.nextUrl.origin));
  return ok({ booking: toClientView(booking) }, 201);
});
