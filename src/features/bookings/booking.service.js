// Booking rules. Server only.
import { randomBytes } from "node:crypto";
import { SlotTakenError, bookingRepo, designRepo, settingsRepo } from "@/lib/db";
import { PROOFS } from "@/lib/db/mongo";
import { BOOKING_STATUS, BOOKING_WINDOW_DAYS, MAX_UPCOMING_PER_PHONE, PAYMENT_STATUS, TAKEN_STATUSES } from "@/config/constants";
import { addDays, firstBookingDate, isISODate, isPast, todayISO } from "@/lib/dates";
import { badRequest, conflict, notFound } from "@/lib/http-error";
import { removeFile, saveDataUrlImage } from "@/lib/uploads";
import { needsDownpayment, validateBookingInput } from "./booking.validation";

// Private key for the client's own booking link (/my-booking/<token>). Hard to guess, never listed.
const newToken = () => randomBytes(18).toString("base64url");
export const isToken = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{20,40}$/.test(value);

// What a client may see about her own booking: no other client's data, no file paths.
export function toClientView(b) {
  return {
    token: b.token,
    name: b.name,
    designName: b.designName,
    colorName: b.colorName,
    colorHex: b.colorHex,
    price: b.price,
    date: b.date,
    time: b.time,
    nailType: b.nailType,
    location: b.location,
    status: b.status,
    finishedAt: b.finishedAt ?? null,
    payment: b.payment ? { amount: b.payment.amount, method: b.payment.method, status: b.payment.status } : null,
    feedback: b.feedback ? { rating: b.feedback.rating, comment: b.feedback.comment } : null,
  };
}

// { "2026-12-22": ["10:00", "14:00"], ... } for the days asked for.
export async function getTakenTimes(from, days) {
  if (!isISODate(from)) throw badRequest("from must be a date like 2026-12-22.");
  const count = Math.min(Math.max(Number(days) || 1, 1), 62);
  const to = addDays(from, count - 1);
  const taken = {};
  for (let i = 0; i < count; i++) taken[addDays(from, i)] = [];
  for (const b of await bookingRepo.list({ from, to })) {
    if (TAKEN_STATUSES.includes(b.status)) taken[b.date].push(b.time);
  }
  return taken;
}

// Same attempt sent again (the first answer never reached the phone): the same person, day and time.
const sameAttempt = (earlier, data) =>
  earlier && earlier.phone === data.phone && earlier.date === data.date && earlier.time === data.time;

// Returns { booking, repeated }. repeated is true when this attempt was already saved by an earlier
// send: the client gets that booking back instead of "already booked" or a second booking.
export async function createBooking(input) {
  const { slots, payment } = await settingsRepo.get();
  const design = typeof input?.designId === "string" ? await designRepo.get(input.designId.trim()) : null;
  const { data, errors } = validateBookingInput(input, { slots, design, payment });

  if (data.requestId) {
    const earlier = await bookingRepo.getByRequestId(data.requestId);
    if (sameAttempt(earlier, data)) return { booking: earlier, repeated: true };
  }

  if (!errors.designId) {
    if (!design) errors.designId = "This design is no longer offered. Choose another.";
    else if (!design.available) errors.designId = `${design.name} is not available right now. Choose another.`;
    else {
      // Copy name, picture, color and price so the booking stays correct if the design changes later.
      const color = design.colors?.find((c) => c.id === data.colorId);
      Object.assign(data, {
        designName: design.name,
        designImage: design.image,
        colorName: color?.name ?? "",
        colorHex: color?.hex ?? "",
        price: design.price ?? null,
      });
    }
  }
  if (!errors.date && data.date < firstBookingDate()) {
    errors.date = "Same-day bookings are closed. Choose tomorrow or a later date.";
  }
  if (!errors.date && data.date > addDays(todayISO(), BOOKING_WINDOW_DAYS)) {
    errors.date = `Bookings open ${BOOKING_WINDOW_DAYS} days ahead. Choose an earlier date.`;
  }
  if (!errors.date && !errors.time && isPast(data.date, data.time)) {
    errors.time = "That time has passed. Choose a later one.";
  }
  if (!errors.phone) {
    const upcoming = await bookingRepo.count({ from: todayISO(), phone: data.phone, status: BOOKING_STATUS.BOOKED });
    if (upcoming >= MAX_UPCOMING_PER_PHONE) {
      errors.phone = `This number already has ${upcoming} bookings coming up. Message Fionails to book more.`;
    }
  }
  if (Object.keys(errors).length) throw badRequest("Please check the highlighted fields.", errors);

  // Save the payment screenshot privately, then the booking. Remove the file again if the time was taken.
  const { paymentProof, requestId, ...fields } = data;
  const proofFile = paymentProof ? await saveDataUrlImage(paymentProof, PROOFS, "paymentProof") : null;
  const booking = {
    ...fields,
    status: BOOKING_STATUS.BOOKED,
    token: newToken(),
    ...(requestId && { requestId }),
    payment: proofFile
      ? {
          amount: Number(payment.amount),
          method: payment.method,
          proofFile,
          status: PAYMENT_STATUS.PENDING,
          sentAt: new Date().toISOString(),
        }
      : null,
  };
  const result = await bookingRepo.createIfFree(booking);
  if (!result.ok) {
    await removeFile(PROOFS, proofFile);
    // Two sends of one attempt at the same instant: the slower one finds the faster one's booking.
    const earlier = requestId ? await bookingRepo.getByRequestId(requestId) : null;
    if (sameAttempt(earlier, data)) return { booking: earlier, repeated: true };
    throw conflict("Someone just booked that time. Please choose another.");
  }
  return { booking: result.booking, repeated: false };
}

export async function listBookingsForDay(date) {
  if (!isISODate(date)) throw badRequest("date must be a date like 2026-12-22.");
  return bookingRepo.list({ date });
}

export async function setBookingStatus(id, status) {
  if (![BOOKING_STATUS.DONE, BOOKING_STATUS.CANCELLED, BOOKING_STATUS.BOOKED].includes(status)) {
    throw badRequest("status must be done, cancelled or booked.");
  }
  // finishedAt tells the client's browser to show the "your nails are done" thank-you.
  // Restoring a cancelled booking fails if someone else took its time since (the slot index decides).
  try {
    const booking = await bookingRepo.update(id, {
      status,
      finishedAt: status === BOOKING_STATUS.DONE ? new Date().toISOString() : null,
    });
    if (!booking) throw notFound("Booking not found.");
    return booking;
  } catch (err) {
    if (err instanceof SlotTakenError) throw conflict("That time has been booked by someone else.");
    throw err;
  }
}

// The client's browser keeps the tokens of bookings made on it and asks for their status.
export async function getBookingsByTokens(tokens) {
  const list = (Array.isArray(tokens) ? tokens : []).filter(isToken).slice(0, 20);
  if (!list.length) return [];
  return (await bookingRepo.getByTokens(list)).map(toClientView);
}

export async function getBookingByToken(token) {
  const booking = isToken(token) ? await bookingRepo.getByToken(token) : null;
  return booking ? toClientView(booking) : null;
}
