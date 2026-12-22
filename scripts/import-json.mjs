// One-time move from the old JSON storage (data/db.json + picture folders) into MongoDB.
//   npm run db:import                  imports data/db.json
//   npm run db:import -- path/to/db.json
// Safe to run again: records are matched by id and replaced, and pictures already stored are skipped.
import fs from "node:fs";
import path from "node:path";
import { GridFSBucket } from "mongodb";
import { PROOFS, UPLOADS, closeDb, getDb } from "../src/lib/db/mongo.js";
import { TAKEN_STATUSES } from "../src/config/constants.js";

const file = process.argv[2] || path.join(process.cwd(), "data", "db.json");
if (!fs.existsSync(file)) {
  console.error(`Nothing to import: ${file} does not exist.`);
  process.exit(1);
}
const json = JSON.parse(fs.readFileSync(file, "utf8"));
const db = await getDb();
const replace = (collection, docs) =>
  docs.length
    ? db.collection(collection).bulkWrite(docs.map((doc) => ({ replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } })))
    : null;

const designs = (json.designs ?? []).map(({ id, ...rest }) => ({ _id: id, ...rest }));
const bookings = (json.bookings ?? []).map(({ id, ...rest }) => ({
  _id: id,
  ...rest,
  ...(TAKEN_STATUSES.includes(rest.status) && { slotKey: `${rest.date} ${rest.time}` }),
}));
await replace("designs", designs);
await replace("bookings", bookings);
if (json.settings) await db.collection("meta").replaceOne({ _id: "settings" }, json.settings, { upsert: true });
if (json.auth) await db.collection("meta").replaceOne({ _id: "auth" }, { passwordHash: null, ...json.auth }, { upsert: true });

// Pictures: data/uploads -> "uploads" bucket, data/payment-proofs -> "proofs" bucket. Names stay the same.
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
let pictures = 0;
for (const [folder, bucketName] of [["uploads", UPLOADS], ["payment-proofs", PROOFS]]) {
  const dir = path.join(path.dirname(file), folder);
  if (!fs.existsSync(dir)) continue;
  const bucket = new GridFSBucket(db, { bucketName });
  for (const name of fs.readdirSync(dir)) {
    const type = TYPES[name.split(".").pop().toLowerCase()];
    if (!type || (await bucket.find({ filename: name }).limit(1).toArray()).length) continue;
    await new Promise((resolve, reject) => {
      const stream = bucket.openUploadStream(name, { metadata: { contentType: type } });
      stream.once("finish", resolve).once("error", reject);
      stream.end(fs.readFileSync(path.join(dir, name)));
    });
    pictures += 1;
  }
}

console.log(
  `Imported ${designs.length} designs, ${bookings.length} bookings, settings, login state and ${pictures} pictures into "${db.databaseName}".`
);
await closeDb();
