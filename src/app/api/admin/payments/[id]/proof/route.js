import { handle } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { getPaymentProof } from "@/features/payments/payment.service";

// The client's payment screenshot. Admin only; never cached by shared caches.
export const GET = handle("api/admin/payments/proof", async (_request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const image = await getPaymentProof(id);
  return new Response(image.bytes, { headers: { "Content-Type": image.type, "Cache-Control": "private, no-store" } });
});
