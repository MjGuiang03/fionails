import { handle, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { listBookingsForDay } from "@/features/bookings/booking.service";
import { todayISO } from "@/lib/dates";

export const dynamic = "force-dynamic";

// GET /api/admin/bookings?date=2026-12-22
export const GET = handle("api/admin/bookings", async (request) => {
  await requireAdmin();
  const date = request.nextUrl.searchParams.get("date") || todayISO();
  return ok({ date, bookings: await listBookingsForDay(date) });
});
