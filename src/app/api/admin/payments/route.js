import { handle, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { listPayments } from "@/features/payments/payment.service";

export const dynamic = "force-dynamic";

// GET /api/admin/payments?status=pending|verified|rejected (no status = all)
export const GET = handle("api/admin/payments", async (request) => {
  await requireAdmin();
  return ok(await listPayments(request.nextUrl.searchParams.get("status") || ""));
});
