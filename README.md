# Fionails

The booking site and admin dashboard for Fionails nail extensions.
It is built with Next.js 15, React 19 and Tailwind CSS 4. Data is stored in MongoDB, and pictures in MongoDB GridFS.

- `/` is the landing page. Clients see the designs, prices and colors, and book a time.
- `/admin` is the nail tech's dashboard: her day, Finish / Cancel, month counts, a bookings chart, and designs (price, colors, availability).
- `/admin/payments` lists downpayment screenshots to verify or reject. `/admin/feedback` shows client ratings. `/admin/settings` holds times, downpayment details (amount, number, QR) and social links.
- `/my-booking/<token>` is a client's private booking page (link shown after booking). When the nail tech taps Finish, the client sees a thank-you there, and on the landing page in the same browser, and can leave feedback.

The downpayment number `0900 000 0000` is a **placeholder**. Set the real number and QR in `/admin/settings` before going live.

## Run it

```bash
npm install
cp .env.example .env.local   # then set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SECRET
npm run dev                  # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

### Sample data

```bash
npm run seed              # adds sample bookings for this year (marked sample: true)
npm run seed -- --clear   # removes the samples, keeps real bookings
npm run db:import         # one-time: copies an old data/db.json and its pictures into MongoDB
```

The five starting designs have **placeholder prices** (₱450 to ₱650). Set the real prices in `/admin` → Designs → Edit.

## Environment

| Variable | What it is |
|---|---|
| `ADMIN_EMAIL` | Email the nail tech logs in with at `/admin` |
| `ADMIN_PASSWORD` | Password for `/admin` |
| `ADMIN_SECRET` | A long random string that signs the login cookie |
| `MONGODB_URI` | MongoDB connection string. Local: `mongodb://127.0.0.1:27017`. Production: your MongoDB Atlas string |
| `MONGODB_DB` | Optional. Database name. Default: `fionails` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional. A Telegram message to the nail tech for every new booking |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Optional. Emails to clients who give an email: their booking link when they book, and a "confirmed" email when you verify their downpayment (Gmail App password; up to about 500 a day) |
| `SITE_URL` | Optional. Public address for links in messages. Found automatically on Vercel |
| `TRUST_PROXY` | Set to `1` behind a proxy that sets `x-forwarded-for` (Render, Railway, Nginx, Cloudflare), so limits count each visitor apart. Leave it out when the app is reached directly |

## Hosting

Any Node host works (Render, Railway, Vercel, a VPS), because everything is stored in MongoDB and nothing on the server's disk.
Use MongoDB Atlas in production:
1. Create a cluster.
2. Add a database user with a strong password.
3. Allow your host's IP addresses under Network Access.
4. Set `MONGODB_URI` on the host.

Turn on Atlas backups. On the free tier, export now and then with `mongodump`.
`vercel.json` runs the server in Hong Kong (`hkg1`), next to the Atlas cluster (AWS Hong Kong, `ap-east-1`) and close to the Philippines. If the cluster moves, change `regions` to match it.
The landing page is cached and refreshes as soon as designs or settings change in admin.
Rate limits are counted in MongoDB (the `rate_limits` collection), so every server copy shares them. Old counters delete themselves.

## Security

- **Admin login**: an HMAC-signed, httpOnly cookie that lasts 7 days. Changing `ADMIN_EMAIL` or `ADMIN_PASSWORD` ends every session. **Settings → Log out on all devices** does the same.
- **Password**: change it in **Settings → Password** (at least 8 characters, with letters). It is stored as a scrypt hash in MongoDB and replaces `ADMIN_PASSWORD`. Forgot it? Run `npm run reset-password` on the server. Then `ADMIN_PASSWORD` from `.env.local` works again.
- **Privacy**: `/privacy` explains what is collected and why, and how to have it deleted (Philippine Data Privacy Act). It is linked from the footer and the booking form. Review its wording before launch.
- **Login limits**: 5 wrong tries per visitor and 20 from everyone together per 15 minutes. The shared limit also locks the nail tech out until it resets. Sessions that are already logged in keep working.
- **Booking limits**: 4 bookings per visitor and 30 in total per hour, and at most 2 upcoming bookings per mobile number.
- **Requests**: bodies over 6 MB are refused. Every input is checked on the server, and free text is cleaned by `src/lib/text.js`.
- **Headers** (`next.config.mjs`):
  - a Content Security Policy that allows only this site
  - no framing by other sites
  - `nosniff`
  - a strict referrer policy
  - HSTS
- **Time zone**: "today", same-day rules and past times always use Asia/Manila (`SHOP_TIME_ZONE` in `src/lib/dates.js`), so any server clock is fine (Vercel runs in UTC).
- **Double booking**: a unique index on the booked time (`slotKey`) lets only one booking hold a time. If two clients book the same time at the same moment, one is saved and the other gets "Someone just booked that time".
- **Payment screenshots** are in the private GridFS bucket `proofs`. Only the admin can open them, and each upload's file signature is checked to be a real JPG, PNG or WebP.
- **Personal data**: names, mobile numbers, addresses and payment screenshots are stored in MongoDB. Keep the connection string secret, limit Atlas network access, back it up, and delete old proofs you no longer need.

## Folder map

```
src/
  app/                      routes only: pages and API handlers stay thin
    (site)/page.jsx         landing page
    admin/                  dashboard + login
    api/                    route handlers: public, availability, bookings, my-bookings, uploads, auth, admin/*
  features/<feature>/       the code for one feature
    *.service.js            rules and data access (server only)
    *.validation.js         input checks (shared by browser and server)
    components/             UI for that feature
  components/ui/            shared UI: button, dialog, field, segmented control, confirm dialog
  lib/
    db/mongo.js             MongoDB connection, indexes, first-run designs and settings
    db/index.js             repositories: designRepo, bookingRepo, settingsRepo, authRepo (all async)
    uploads.js              pictures in GridFS (uploads: public, proofs: admin only)
    auth.js                 admin cookie: sign, verify, requireAdmin()
    api-response.js         handle() wrapper: logs as [api/...] and returns JSON errors
    api-client.js           browser fetch wrapper (ApiError with status and field errors)
    dates.js, money.js, image.js, http-error.js
  config/                   constants (statuses, slots, currency) and the starting designs
  features/designs/nail-art.js  draws the illustrated nails in any color (live preview + static files)
scripts/                    make-nail-art.mjs, seed.mjs, import-json.mjs, reset-password.mjs
public/img/designs/         illustrated nail images
data/                       old JSON data and backups (not committed; no longer used by the app)
```

### Rules that keep it easy to change

- A time is taken when a booking for it has status `booked` or `done`. Cancelling frees it.
- `bookingRepo.createIfFree` checks and saves in one synchronous step, so two clients can't book the same time.
- Each booking keeps a copy of the design name, picture, color and price. Editing or deleting a design never changes past bookings.
- To move to Postgres or Supabase, rewrite `src/lib/db/` and keep the same repository methods. Nothing else needs to change.
- Every API error is logged with its route tag, e.g. `[api/bookings]`. Validation errors return 400 with a message for each field.
