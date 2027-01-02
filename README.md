# Unfazed

Practice management and client portal SaaS for independent therapists in India. Therapists get a single workspace for scheduling, client records, clinical notes, billing, real-time chat, and practice analytics, paired with a branded public booking link (`/:slug`) and client portal (`/:slug/portal`).

Built on the MERN stack (`Unfazed-backend/` + `Unfazed-frontend/`) with Socket.io for live messaging, PDFKit for GST-inclusive invoices, and a centralized entitlement layer for subscription tier gating.

---

## Architecture

The repo is split into two sibling applications under one root:

- **API & Real-Time Server (`Unfazed-backend/`)** — Express 5, Mongoose (MongoDB Atlas), JWT authentication, Socket.io, PDFKit, and Razorpay webhook verification.
- **Web Client (`Unfazed-frontend/`)** — React + Vite, React Router, Tailwind CSS, Axios, Socket.io Client, TipTap, and Recharts. Styled with a Calm Clinical × Editorial Serif theme (`#F7F7F4`, `#1E3A34`, `#3F6A5A`, `Fraunces` + `Plus Jakarta Sans`).

### Key Design Decisions

- **Centralized entitlements (`src/services/entitlementService.js`)** — No route or UI component checks tier strings directly. Everything goes through `canAccess(therapistId, featureKey)` backed by the `SubscriptionTierConfig` collection.
- **API-level note isolation** — Private clinical notes are filtered out at the controller query level (`visibility: "shared"`) on client portal routes, never hidden only in the UI.
- **Isolated external integrations** — `notificationService.js` is structured as an event-driven service currently logging/queuing notifications so Nodemailer, Twilio, or the Meta WhatsApp API can be swapped in without touching controllers.

---

## Implemented Modules

1. **Auth, Profile & Branded Link**
   - Therapist registration/login with `bcryptjs` password hashing and 7-day JWT auth.
   - Unique slug generation and public profile rendering at `/:slug`.
   - Password visibility toggle on both Login and Register forms.

2. **Scheduling**
   - Weekly recurring availability template with configurable session duration and buffer time.
   - Public slot lookup (`GET /api/scheduling/:slug/slots?date=YYYY-MM-DD`) and instant booking.
   - Double-booking prevention enforced via unique indexing on exact slot start times (`409 Conflict` on duplicates).

3. **Client CRM**
   - Client records linked to the owning therapist, auto-created/upserted during booking.
   - Search, status filtering, detail drawer with session history, and active-client cap gating (`add_active_client`).

4. **Payments & Invoices**
   - Payment tracking (`gatewayTransactionId`, `platformFee`, `netAmount`, `status`) supporting `upi`, `card`, `netbanking`, `bank_transfer`, `cash`, and `razorpay`.
   - Razorpay order creation and webhook endpoint (`POST /api/payments/webhook`) verified against raw request bytes using HMAC-SHA256 and `crypto.timingSafeEqual` (fails closed with `401` when secret or signature is missing).
   - GST-inclusive PDF invoice generation via `pdfkit` (`subtotal = amount / 1.18`, `gst = amount - subtotal`), gated behind `pdfInvoices`.
   - Development-only `POST /api/payments/:id/simulate-pay` route, disabled when `NODE_ENV=production`.

5. **Clinical Documentation**
   - Rich-text session notes powered by TipTap with `progress`, `general`, `SOAP`, and `DAP` formats.
   - `structuredNoteTemplates` entitlement check enforced on both creation and updates.
   - Shared note HTML sanitized with `DOMPurify` before rendering in the client portal.

6. **Communication**
   - Bidirectional real-time chat between `/messages` and `/:slug/portal` over Socket.io with typing indicators.
   - Event-driven `notificationService.js` stub for booking, payment, and reminder events.

7. **Subscription Tiers & Analytics**
   - `SubscriptionTierConfig` seeded via `src/utils/seedTiers.js`.
   - Entitlement endpoints (`GET /api/therapists/entitlements`) paired with the `useEntitlement` hook.
   - Analytics overview backed by MongoDB aggregation pipelines (revenue, active clients, sessions, notes).

---

## Folder Structure

Unfazed/
├── Unfazed-backend/
│ ├── src/
│ │ ├── config/ # db.js, razorpay.js
│ │ ├── controllers/ # auth, therapist, scheduling, client, note, payment, portal, analytics
│ │ ├── middleware/ # authMiddleware, entitlementMiddleware, errorHandler
│ │ ├── models/ # Therapist, Client, Session, SessionNote, Availability, Payment, SubscriptionTierConfig
│ │ ├── routes/ # Express route modules
│ │ ├── services/ # entitlementService, invoiceService, notificationService
│ │ ├── sockets/ # chatSocket.js
│ │ ├── utils/ # generateSlug.js, seedTiers.js
│ │ ├── app.js
│ │ └── server.js
│ ├── .env.example
│ └── package.json
└── Unfazed-frontend/
├── src/
│ ├── api/ # Axios instance
│ ├── components/ # Layout, chat, common, payments
│ ├── context/ # AuthContext
│ ├── hooks/ # useEntitlement
│ ├── pages/ # auth/, therapist/, client/
│ └── routes/ # AppRoutes.jsx
├── .env.example
├── vercel.json # SPA rewrite rule for /:slug routes
└── package.json

---

## Local Setup

### Prerequisites

- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB instance)

### 1. Backend

cd Unfazed-backend
npm install
cp .env.example .env

Fill in `.env`:
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/unfazed?retryWrites=true&w=majority
JWT_SECRET=your_random_secret_here
CLIENT_URL=http://localhost:5173
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

Seed the subscription tier configs once, then start the API:
node src/utils/seedTiers.js
npm run dev

API and Socket.io run on `http://localhost:5000` (health check at `GET /api/health`).

### 2. Frontend

cd Unfazed-frontend
npm install
cp .env.example .env

VITE_API_BASE_URL=http://localhost:5000/api

Start the dev server:
npm run dev

App runs on `http://localhost:5173`.

---

## Deployment

- **Backend (Render / Railway):** Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend origin), `RAZORPAY_WEBHOOK_SECRET`, and `NODE_ENV=production`. Run `node src/utils/seedTiers.js` once against the production database.
- **Frontend (Vercel):** Set `VITE_API_BASE_URL` to your deployed backend URL ending in `/api`. `vercel.json` is already configured to rewrite SPA routes (`/:slug`, `/:slug/portal`) to `index.html`.

---

## Known Limitations (Demo Scope)

This build covers core end-to-end workflows for a course/portfolio deployment. Before handling real patient data in production, the following would need to be added:

- **Client Portal & Socket.io auth:** Portal lookup currently uses `slug + email` without OTP/magic-link tokens, and chat rooms do not verify socket auth tokens or persist messages to MongoDB (history lives in memory).
- **Notifications:** WhatsApp/SMS/Email delivery in `notificationService.js` is intentionally stubbed to structured logs.
- **Extended M2–M4 scope:** Session packages (`3/6/12` bundles), one-off availability overrides/blocked dates, and structured intake + digital consent timestamps are not yet implemented.
- **Security hygiene:** Rotate `MONGO_URI` credentials and `JWT_SECRET` when moving to a public deployment.
