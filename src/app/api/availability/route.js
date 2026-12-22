import { handle, ok } from "@/lib/api-response";
import { getTakenTimes } from "@/features/bookings/booking.service";
import { getSettings } from "@/features/settings/settings.service";
import { todayISO } from "@/lib/dates";

export const dynamic = "force-dynamic";

// GET /api/availability?from=2026-12-22&days=7
export const GET = handle("api/availability", async (request) => {
  const params = request.nextUrl.searchParams;
  const from = params.get("from") || todayISO();
  const [taken, settings] = await Promise.all([getTakenTimes(from, params.get("days") || 7), getSettings()]);
  return ok({ slots: settings.slots, taken, now: new Date().toISOString() });
});
