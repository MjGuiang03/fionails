import { handle, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { getStats } from "@/features/stats/stats.service";

export const dynamic = "force-dynamic";

// GET /api/admin/stats?year=2026&month=11&today=2026-12-22 (month is 0-11; today is the browser's date,
// which decides whether the chart shows days, weeks or months)
export const GET = handle("api/admin/stats", async (request) => {
  await requireAdmin();
  const params = request.nextUrl.searchParams;
  return ok(await getStats(params.get("year"), params.get("month") ?? undefined, params.get("today") ?? undefined));
});
