// MongoDB connection, indexes and first-run data. Only src/lib/db/ and scripts/ should import this file.
// Keep imports relative (no "@/") so the scripts in scripts/ can use it too.
import { GridFSBucket, MongoClient } from "mongodb";
import { DEFAULT_PAYMENT, DEFAULT_SLOTS, DEFAULT_SOCIALS } from "../../config/constants.js";
import { SEED_DESIGNS } from "../../config/seed-designs.js";

// GridFS buckets for pictures. "uploads" is public (design photos, payment QR);
// "proofs" holds payment screenshots and only admin routes read it.
export const UPLOADS = "uploads";
export const PROOFS = "proofs";

// One client for the whole process. In development Next.js reloads modules on every change,
// so the client lives on globalThis instead of opening a new connection each time.
const cache = (globalThis.__fionailsMongo ??= { client: null, ready: null });

function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing. Set it in .env.local (see .env.example).");
  cache.client ??= new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000 });
  return cache.client;
}

// The database, with indexes and first-run data in place. Safe to call on every request.
export function getDb() {
  cache.ready ??= (async () => {
    const client = connect();
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || "fionails");
    await setUp(db);
    return db;
  })().catch((err) => {
    cache.ready = null; // try again on the next request instead of failing forever
    throw err;
  });
  return cache.ready;
}

export async function getBucket(name) {
  return new GridFSBucket(await getDb(), { bucketName: name });
}

// Closes the connection. Scripts call this so Node can exit.
export async function closeDb() {
  if (cache.client) await cache.client.close();
  cache.client = null;
  cache.ready = null;
}

// Raise this when setUp changes (a new index, new first-run data), so existing databases run it again.
const SCHEMA_VERSION = 3;

async function setUp(db) {
  // A new server copy (common on Vercel) checks one document instead of rebuilding indexes each time.
  const meta = db.collection("meta");
  if ((await meta.findOne({ _id: "schema" }))?.version === SCHEMA_VERSION) return;

  const bookings = db.collection("bookings");
  await Promise.all([
    // A time can hold one active booking. slotKey ("2026-12-23 14:00") is set only while a booking
    // is booked or done, so two clients can never take the same time, even at the same instant.
    bookings.createIndex({ slotKey: 1 }, { unique: true, partialFilterExpression: { slotKey: { $exists: true } } }),
    bookings.createIndex({ token: 1 }, { unique: true, partialFilterExpression: { token: { $exists: true } } }),
    bookings.createIndex({ date: 1, time: 1 }),
    bookings.createIndex({ phone: 1, status: 1, date: 1 }),
    bookings.createIndex({ requestId: 1 }, { partialFilterExpression: { requestId: { $exists: true } } }),
    db.collection("designs").createIndex({ order: 1 }),
    // Rate-limit counters delete themselves once their window has ended (MongoDB checks about once a minute).
    db.collection("rate_limits").createIndex({ resetAt: 1 }, { expireAfterSeconds: 0 }),
  ]);

  // First run: default settings, login state and the starting designs.
  const created = await meta.updateOne(
    { _id: "settings" },
    { $setOnInsert: { slots: [...DEFAULT_SLOTS], socials: { ...DEFAULT_SOCIALS }, payment: { ...DEFAULT_PAYMENT } } },
    { upsert: true }
  );
  await meta.updateOne({ _id: "auth" }, { $setOnInsert: { sessionVersion: 1, passwordHash: null } }, { upsert: true });
  if (created.upsertedCount === 1 && (await db.collection("designs").countDocuments()) === 0) {
    await db
      .collection("designs")
      .insertMany(SEED_DESIGNS.map(({ id, ...design }, index) => ({ _id: id, ...design, available: true, order: index })));
  }
  await meta.updateOne({ _id: "schema" }, { $set: { version: SCHEMA_VERSION } }, { upsert: true });
}
