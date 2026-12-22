import { handle, ok } from "@/lib/api-response";
import { getBookingsByTokens } from "@/features/bookings/booking.service";

export const dynamic = "force-dynamic";

// GET /api/my-bookings?tokens=a,b — status of bookings made in this browser.
// Only someone holding a booking's private token can read it.
export const GET = handle("api/my-bookings", async (request) => {
  const tokens = (request.nextUrl.searchParams.get("tokens") ?? "").split(",");
  return ok({ bookings: await getBookingsByTokens(tokens) });
});
