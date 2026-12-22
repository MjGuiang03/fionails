import { handle, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { listFeedback } from "@/features/feedback/feedback.service";

export const dynamic = "force-dynamic";

export const GET = handle("api/admin/feedback", async () => {
  await requireAdmin();
  return ok(await listFeedback());
});
