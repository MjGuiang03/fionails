import { handle, ok, readJson } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { setBookingStatus } from "@/features/bookings/booking.service";

// PATCH { status: "done" | "cancelled" }. Cancelling frees the time for clients.
export const PATCH = handle("api/admin/bookings/[id]", async (request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const { status } = await readJson(request);
  return ok({ booking: await setBookingStatus(id, status) });
});
