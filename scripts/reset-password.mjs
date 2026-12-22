// Forgot the admin password? Run this on the server:
//   npm run reset-password
// It removes the password set in Settings, so ADMIN_PASSWORD from .env.local works again,
// and logs out every device. Then log in at /admin and set a new password in Settings.
// Needs the database connection (MONGODB_URI), so only the person who runs the site can do it.
import { closeDb, getDb } from "../src/lib/db/mongo.js";

const db = await getDb();
const before = await db.collection("meta").findOne({ _id: "auth" });
await db.collection("meta").updateOne(
  { _id: "auth" },
  { $set: { passwordHash: null, passwordChangedAt: new Date().toISOString() }, $inc: { sessionVersion: 1 } }
);
console.log(
  before?.passwordHash
    ? "Password reset. Log in with ADMIN_PASSWORD from .env.local, then set a new one in Settings."
    : "No password was set in Settings, so ADMIN_PASSWORD from .env.local is already the one in use. Every device was logged out."
);
await closeDb();
