// Adds sample bookings so the dashboard chart and cards have something to show.
//   npm run seed            add sample bookings for this year (replaces earlier samples)
//   npm run seed -- --clear remove sample bookings, keep real ones
// Sample bookings carry sample: true and never touch real bookings.
import { randomUUID } from "node:crypto";
import { closeDb, getDb } from "../src/lib/db/mongo.js";
import { BOOKING_STATUS, LOCATIONS, NAIL_TYPES, TAKEN_STATUSES } from "../src/config/constants.js";

const db = await getDb();
const bookings = db.collection("bookings");

// Earlier samples are always removed first, so running the seed again replaces them.
const removed = await bookings.deleteMany({ sample: true });
if (process.argv.includes("--clear")) {
  const kept = await bookings.countDocuments();
  console.log(`Removed ${removed.deletedCount} sample bookings. ${kept} real bookings kept.`);
  await closeDb();
  process.exit(0);
}
const real = await bookings.find().toArray();

let seed = 20261221;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (list) => list[Math.floor(rand() * list.length)];

const NAMES = [
  "Andrea Santos", "Bea Cruz", "Carla Reyes", "Dana Lim", "Ella Garcia", "Faye Mendoza", "Gia Ramos",
  "Hannah Tan", "Isla Bautista", "Jessa Flores", "Kim Navarro", "Lara Castillo", "Mika Aquino", "Nina Torres",
];
const colorAndPrice = (design) => {
  const color = design.colors?.length ? pick(design.colors) : null;
  return { colorId: color?.id ?? "", colorName: color?.name ?? "", colorHex: color?.hex ?? "", price: design.price ?? null };
};
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const now = new Date();
const year = now.getFullYear();
const today = iso(now);
const slots = (await db.collection("meta").findOne({ _id: "settings" })).slots;
const designs = (await db.collection("designs").find().sort({ order: 1 }).toArray()).map(({ _id, ...d }) => ({ id: _id, ...d }));
// Rough monthly shape: up, dip, up again.
const PER_MONTH = [14, 9, 16, 21, 15, 24, 28, 19, 23, 27, 20, 30];

const taken = new Set(real.filter((b) => b.status !== BOOKING_STATUS.CANCELLED).map((b) => `${b.date} ${b.time}`));
const samples = [];

for (let month = 0; month < 12; month++) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let n = 0; n < PER_MONTH[month]; n++) {
    let date;
    let time;
    for (let tries = 0; tries < 40; tries++) {
      date = `${year}-${pad(month + 1)}-${pad(1 + Math.floor(rand() * daysInMonth))}`;
      time = pick(slots);
      if (!taken.has(`${date} ${time}`)) break;
    }
    if (taken.has(`${date} ${time}`)) continue;

    const past = new Date(`${date}T${time}:00`) < now;
    const cancelled = rand() < 0.08;
    if (!cancelled) taken.add(`${date} ${time}`);
    const design = pick(designs);
    const location = pick(LOCATIONS).value;
    samples.push({
      id: randomUUID(),
      sample: true,
      designId: design.id,
      designName: design.name,
      designImage: design.image,
      ...colorAndPrice(design),
      name: pick(NAMES),
      phone: `0917 ${100 + Math.floor(rand() * 900)} ${1000 + Math.floor(rand() * 9000)}`,
      date,
      time,
      nailType: pick(NAIL_TYPES).value,
      location,
      address: location === "home-service" ? "Sample St., Sample City" : "",
      status: cancelled ? BOOKING_STATUS.CANCELLED : past ? BOOKING_STATUS.DONE : BOOKING_STATUS.BOOKED,
      createdAt: new Date().toISOString(),
    });
  }
}

// Make sure today has a few bookings to try Finish / Cancel on.
for (const time of slots.slice(2, 5)) {
  if (taken.has(`${today} ${time}`)) continue;
  taken.add(`${today} ${time}`);
  const design = pick(designs);
  samples.push({
    id: randomUUID(),
    sample: true,
    designId: design.id,
    designName: design.name,
    designImage: design.image,
    ...colorAndPrice(design),
    name: pick(NAMES),
    phone: "0917 555 0101",
    date: today,
    time,
    nailType: "extension",
    location: "home-service",
    address: "Sample St., Sample City",
    status: BOOKING_STATUS.BOOKED,
    createdAt: new Date().toISOString(),
  });
}

if (samples.length) {
  await bookings.insertMany(
    samples.map(({ id, ...b }) => ({ _id: id, ...b, ...(TAKEN_STATUSES.includes(b.status) && { slotKey: `${b.date} ${b.time}` }) }))
  );
}
console.log(`Added ${samples.length} sample bookings for ${year} to "${db.databaseName}".`);
console.log("Remove them later with: npm run seed -- --clear");
await closeDb();
