// Repositories: the only way features read or change stored data. Every method is async.
// Documents use the record id as MongoDB's _id; callers only ever see `id`.
import { randomUUID } from "node:crypto";
import { getDb } from "./mongo.js";
import { TAKEN_STATUSES } from "../../config/constants.js";

const collection = async (name) => (await getDb()).collection(name);

// { _id, ...rest } -> { id, ...rest }. slotKey (see mongo.js) and requestId are internal and never leave this file.
const fromDoc = (doc) => {
  if (!doc) return null;
  const { _id, slotKey, requestId, ...rest } = doc;
  return { id: _id, ...rest };
};
const fromMeta = (doc) => {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
};

// Thrown when a booking would take a time that already has an active booking.
export class SlotTakenError extends Error {
  constructor() {
    super("That time is already booked.");
    this.name = "SlotTakenError";
  }
}
const isDuplicateSlot = (err) => err?.code === 11000 && Object.keys(err.keyPattern ?? {}).includes("slotKey");
const slotKeyFor = (booking) => `${booking.date} ${booking.time}`;

export const designRepo = {
  async list() {
    const rows = await (await collection("designs")).find().sort({ order: 1 }).toArray();
    return rows.map(fromDoc);
  },
  async get(id) {
    if (typeof id !== "string") return null;
    return fromDoc(await (await collection("designs")).findOne({ _id: id }));
  },
  async create(data) {
    const designs = await collection("designs");
    const [last] = await designs.find().sort({ order: -1 }).limit(1).toArray();
    const doc = { _id: randomUUID(), available: true, order: (last?.order ?? -1) + 1, ...data };
    await designs.insertOne(doc);
    return fromDoc(doc);
  },
  async update(id, patch) {
    const doc = await (await collection("designs")).findOneAndUpdate(
      { _id: id },
      { $set: patch },
      { returnDocument: "after" }
    );
    return fromDoc(doc);
  },
  async remove(id) {
    const result = await (await collection("designs")).deleteOne({ _id: id });
    return result.deletedCount > 0;
  },
};

// filter: date, from, to (YYYY-MM-DD), year, phone, status, hasPayment, paymentStatus, hasFeedback.
function bookingQuery(filter) {
  const query = {};
  if (filter.date) query.date = filter.date;
  if (filter.from || filter.to) query.date = { ...(filter.from && { $gte: filter.from }), ...(filter.to && { $lte: filter.to }) };
  if (filter.year) query.date = { $gte: `${filter.year}-01-01`, $lte: `${filter.year}-12-31` };
  if (filter.phone) query.phone = filter.phone;
  if (filter.status) query.status = filter.status;
  if (filter.hasPayment) query.payment = { $type: "object" };
  if (filter.paymentStatus) query["payment.status"] = filter.paymentStatus;
  if (filter.hasFeedback) query.feedback = { $type: "object" };
  return query;
}

export const bookingRepo = {
  async list(filter = {}) {
    const rows = await (await collection("bookings")).find(bookingQuery(filter)).sort({ date: 1, time: 1 }).toArray();
    return rows.map(fromDoc);
  },
  async count(filter = {}) {
    return (await collection("bookings")).countDocuments(bookingQuery(filter));
  },
  // Years that have bookings, for the chart's year picker.
  async years() {
    const rows = await (await collection("bookings"))
      .aggregate([{ $group: { _id: { $substrBytes: ["$date", 0, 4] } } }])
      .toArray();
    return rows.map((r) => Number(r._id)).filter(Number.isInteger);
  },
  async get(id) {
    if (typeof id !== "string") return null;
    return fromDoc(await (await collection("bookings")).findOne({ _id: id }));
  },
  async getByToken(token) {
    if (typeof token !== "string") return null;
    return fromDoc(await (await collection("bookings")).findOne({ token }));
  },
  // The booking saved by an earlier send of the same attempt (see requestId in booking.validation.js).
  async getByRequestId(requestId) {
    if (typeof requestId !== "string" || !requestId) return null;
    return fromDoc(await (await collection("bookings")).findOne({ requestId }));
  },
  async getByTokens(tokens) {
    const rows = await (await collection("bookings")).find({ token: { $in: tokens } }).toArray();
    return rows.map(fromDoc);
  },
  // Saves the booking only if its date and time are still free (the unique slotKey index decides).
  async createIfFree(data) {
    const doc = { _id: randomUUID(), createdAt: new Date().toISOString(), ...data };
    if (TAKEN_STATUSES.includes(doc.status)) doc.slotKey = slotKeyFor(doc);
    try {
      await (await collection("bookings")).insertOne(doc);
      return { ok: true, booking: fromDoc(doc) };
    } catch (err) {
      if (isDuplicateSlot(err)) return { ok: false, reason: "taken" };
      throw err;
    }
  },
  // Changes a booking. A status change also holds or frees its time; throws SlotTakenError
  // when bringing back a cancelled booking whose time someone else has taken since.
  async update(id, patch) {
    const bookings = await collection("bookings");
    const update = { $set: { ...patch, updatedAt: new Date().toISOString() } };
    if (patch.status !== undefined) {
      const current = await bookings.findOne({ _id: id }, { projection: { date: 1, time: 1 } });
      if (!current) return null;
      if (TAKEN_STATUSES.includes(patch.status)) update.$set.slotKey = slotKeyFor(current);
      else update.$unset = { slotKey: "" };
    }
    try {
      return fromDoc(await bookings.findOneAndUpdate({ _id: id }, update, { returnDocument: "after" }));
    } catch (err) {
      if (isDuplicateSlot(err)) throw new SlotTakenError();
      throw err;
    }
  },
  // Adds feedback only if the booking has none yet, in one step, so two sends cannot both land.
  async addFeedbackOnce(id, feedback) {
    const doc = await (await collection("bookings")).findOneAndUpdate(
      { _id: id, feedback: { $in: [null] } },
      { $set: { feedback, updatedAt: new Date().toISOString() } },
      { returnDocument: "after" }
    );
    return fromDoc(doc);
  },
};

export const settingsRepo = {
  async get() {
    return fromMeta(await (await collection("meta")).findOne({ _id: "settings" }));
  },
  async update(patch) {
    const doc = await (await collection("meta")).findOneAndUpdate(
      { _id: "settings" },
      { $set: patch },
      { returnDocument: "after" }
    );
    return fromMeta(doc);
  },
};

// Admin login sessions. A cookie is valid only while it carries the current version.
export const authRepo = {
  async get() {
    return fromMeta(await (await collection("meta")).findOne({ _id: "auth" }));
  },
  async sessionVersion() {
    return (await this.get()).sessionVersion;
  },
  // Hash of the password set in Settings, or null while the one in .env.local is used.
  async passwordHash() {
    return (await this.get()).passwordHash ?? null;
  },
  // Saves a new password hash (or null to go back to .env.local) and ends every session.
  async setPasswordHash(hash) {
    const doc = await (await collection("meta")).findOneAndUpdate(
      { _id: "auth" },
      { $set: { passwordHash: hash, passwordChangedAt: new Date().toISOString() }, $inc: { sessionVersion: 1 } },
      { returnDocument: "after" }
    );
    return doc.sessionVersion;
  },
  // Ends every admin session on every device.
  async bumpSessionVersion() {
    const doc = await (await collection("meta")).findOneAndUpdate(
      { _id: "auth" },
      { $inc: { sessionVersion: 1 } },
      { returnDocument: "after" }
    );
    return doc.sessionVersion;
  },
};

// Rate-limit counters, one document per limiter and client: { _id, count, resetAt }.
// A TTL index on resetAt (see mongo.js) lets MongoDB delete old counters by itself.
export const rateLimitRepo = {
  // The live counter, or null when there is none or its window has ended.
  async get(id) {
    const doc = await (await collection("rate_limits")).findOne({ _id: id });
    return doc && doc.resetAt > new Date() ? { count: doc.count, resetAt: doc.resetAt } : null;
  },
  // Adds one hit in a single atomic step, so hits at the same instant are all counted.
  // An ended window starts again at 1.
  async hit(id, windowMs) {
    const rateLimits = await collection("rate_limits");
    const now = new Date();
    const ended = { $lte: [{ $ifNull: ["$resetAt", new Date(0)] }, now] };
    const update = [
      {
        $set: {
          count: { $cond: [ended, 1, { $add: ["$count", 1] }] },
          resetAt: { $cond: [ended, new Date(now.getTime() + windowMs), "$resetAt"] },
        },
      },
    ];
    try {
      await rateLimits.updateOne({ _id: id }, update, { upsert: true });
    } catch (err) {
      // Two first hits at the same instant can both try to insert: the loser updates instead.
      if (err?.code !== 11000) throw err;
      await rateLimits.updateOne({ _id: id }, update, { upsert: true });
    }
  },
  async remove(id) {
    await (await collection("rate_limits")).deleteOne({ _id: id });
  },
};
