import { handle, ok, readJson } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { setPaymentStatus } from "@/features/payments/payment.service";

// PATCH /api/admin/payments/<booking id> { status: "verified" | "rejected" | "pending" }
export const PATCH = handle("api/admin/payments/[id]", async (request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const { status } = await readJson(request);
  const booking = await setPaymentStatus(id, status);
  return ok({ payment: { id: booking.id, status: booking.payment.status, reviewedAt: booking.payment.reviewedAt } });
});
