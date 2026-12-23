// Downpayments the nail tech checks in admin. Server only.
import { bookingRepo } from "@/lib/db";
import { PROOFS } from "@/lib/db/mongo";
import { PAYMENT_STATUS } from "@/config/constants";
import { badRequest, notFound } from "@/lib/http-error";
import { readImage } from "@/lib/uploads";

const STATUSES = Object.values(PAYMENT_STATUS);

// Bookings that came with a downpayment screenshot. status filters ("pending", ...); empty = all.
// "To check" shows the nearest appointment first; the others show the newest first.
export async function listPayments(status) {
  if (status && !STATUSES.includes(status)) throw badRequest("Unknown payment status.");
  const rows = (await bookingRepo.list({ hasPayment: true, ...(status && { paymentStatus: status }) }))
    .map((b) => ({
      id: b.id,
      name: b.name,
      phone: b.phone,
      designName: b.designName,
      colorName: b.colorName,
      date: b.date,
      time: b.time,
      bookingStatus: b.status,
      price: b.price,
      amount: b.payment.amount,
      method: b.payment.method,
      status: b.payment.status,
      sentAt: b.payment.sentAt,
      reviewedAt: b.payment.reviewedAt ?? null,
      proofUrl: `/api/admin/payments/${b.id}/proof`,
    }));
  if (status !== PAYMENT_STATUS.PENDING) rows.reverse();
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  await Promise.all(STATUSES.map(async (s) => (counts[s] = await bookingRepo.count({ hasPayment: true, paymentStatus: s }))));
  return { payments: rows, counts };
}

// Returns the updated booking and the status it had before, so callers can react to a real change.
export async function setPaymentStatus(id, status) {
  if (!STATUSES.includes(status)) throw badRequest("status must be pending, verified or rejected.");
  const booking = await bookingRepo.get(id);
  if (!booking?.payment) throw notFound("Payment not found.");
  const reviewedAt = status === PAYMENT_STATUS.PENDING ? null : new Date().toISOString();
  const updated = await bookingRepo.update(id, { payment: { ...booking.payment, status, reviewedAt } });
  return { booking: updated, previousStatus: booking.payment.status };
}

export async function getPaymentProof(id) {
  const booking = await bookingRepo.get(id);
  if (!booking?.payment) throw notFound("Payment not found.");
  const image = await readImage(PROOFS, booking.payment.proofFile);
  if (!image) throw notFound("The screenshot file is missing.");
  return image;
}
