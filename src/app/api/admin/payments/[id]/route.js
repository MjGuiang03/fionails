import { after } from "next/server";
import { handle, ok, readJson } from "@/lib/api-response";
import { PAYMENT_STATUS } from "@/config/constants";
import { notifyBookingConfirmed } from "@/features/bookings/booking-notifications";
import { requireAdmin } from "@/lib/auth";
import { setPaymentStatus } from "@/features/payments/payment.service";

// PATCH /api/admin/payments/<booking id> { status: "verified" | "rejected" | "pending" }
export const PATCH = handle("api/admin/payments/[id]", async (request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const { status } = await readJson(request);
  const { booking, previousStatus } = await setPaymentStatus(id, status);
  // Verifying the downpayment confirms the booking: email the client once (the site also shows a window).
  if (status === PAYMENT_STATUS.VERIFIED && previousStatus !== PAYMENT_STATUS.VERIFIED) {
    after(() => notifyBookingConfirmed(booking, request.nextUrl.origin));
  }
  return ok({ payment: { id: booking.id, status: booking.payment.status, reviewedAt: booking.payment.reviewedAt } });
});
