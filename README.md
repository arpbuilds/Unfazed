# Unfazed

[![Live Demo](https://img.shields.io/badge/Live_Demo-unfazed--arp.vercel.app-1E3A34?style=flat-square&logo=vercel&logoColor=white)](https://unfazed-arp.vercel.app)
[![Backend API](https://img.shields.io/badge/API-unfazed--s7mo.onrender.com-3F6A5A?style=flat-square&logo=render&logoColor=white)](https://unfazed-s7mo.onrender.com/api/health)

Practice management and client portal SaaS for independent therapists in India. Therapists get a single workspace for scheduling, client records, clinical notes, billing, real-time chat, and practice analytics, paired with a branded public booking link (`/:slug`) and client portal (`/:slug/portal`).

Built on the MERN stack (`Unfazed-backend/` + `Unfazed-frontend/`) with Socket.io for live messaging, PDFKit for GST-inclusive invoices, and a centralized entitlement layer for subscription tier gating.

> **Live Links**
>
> - **Web App (Vercel):** https://unfazed-arp.vercel.app
> - **API Health (Render):** https://unfazed-s7mo.onrender.com/api/health
> - _Note: The backend runs on Render's free tier, so the first request after inactivity can take ~50 seconds to wake up._

## Tech Stack

| Layer                  | Technologies                                                                                  |
| :--------------------- | :-------------------------------------------------------------------------------------------- |
| **Backend API**        | Node.js (18+), Express 5, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`     |
| **Database**           | MongoDB Atlas                                                                                 |
| **Payments & Billing** | Razorpay (order creation + HMAC-SHA256 webhook verification), PDFKit (GST-inclusive invoices) |
| **Real-Time**          | Socket.io / Socket.io Client                                                                  |
| **Frontend**           | React, Vite, React Router, Tailwind CSS, Axios                                                |
| **UI & Rich Text**     | TipTap (clinical notes), DOMPurify (XSS sanitization), Recharts (analytics)                   |
| **Deployment**         | Render / Railway (Backend), Vercel (Frontend with SPA rewrites)                               |

---

## Architecture & Key Design Decisions

The repository is organized as two sibling applications under one root:

- **Centralized entitlements (`src/services/entitlementService.js`)** — No route or UI component checks tier strings directly. Gated routes go through `canAccess(therapistId, featureKey)` backed by the `SubscriptionTierConfig` collection.
- **API-level note isolation** — Private clinical notes are filtered out at the controller query level (`visibility: "shared"`) on client portal routes rather than hidden only in the UI.
- **Isolated external integrations** — `notificationService.js` uses an event-driven interface currently logging/queuing notifications so Nodemailer, Twilio, or the Meta WhatsApp API can be swapped in without modifying controllers.
- **Design System** — Styled with a Calm Clinical × Editorial Serif theme (`#F7F7F4`, `#1E3A34`, `#3F6A5A`, `Fraunces` + `Plus Jakarta Sans`).

---

## Implemented Modules

|   #   | Module                           | Key Features                                                                                                                                                                                                                                                                                                              |
| :---: | :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1** | **Auth, Profile & Branded Link** | Therapist registration/login with `bcryptjs` and 7-day JWT auth, unique slug generation, public profile at `/:slug`, password visibility toggle on Login/Register.                                                                                                                                                        |
| **2** | **Scheduling**                   | Weekly recurring availability template (configurable duration & buffer time), public slot lookup (`GET /api/scheduling/:slug/slots?date=YYYY-MM-DD`), instant booking, and double-booking prevention via unique index (`409 Conflict`).                                                                                   |
| **3** | **Client CRM**                   | Client records linked to the owning therapist, auto-created/upserted during booking, search & status filters, detail drawer with session history, and active-client cap gating (`add_active_client`).                                                                                                                     |
| **4** | **Payments & Invoices**          | Payment tracking (`upi`, `card`, `netbanking`, `bank_transfer`, `cash`, `razorpay`), Razorpay webhook verified against raw body bytes via HMAC-SHA256 + `crypto.timingSafeEqual` (fails closed with `401`), GST-inclusive PDF invoice via `pdfkit` (`pdfInvoices` gated), dev-only `simulate-pay` disabled in production. |
| **5** | **Clinical Documentation**       | TipTap rich-text editor with `progress`, `general`, `SOAP`, and `DAP` formats; `structuredNoteTemplates` entitlement enforced on both create & update; shared note HTML sanitized with `DOMPurify`.                                                                                                                       |
| **6** | **Communication**                | Bidirectional real-time chat between `/messages` and `/:slug/portal` over Socket.io with typing indicators; event-driven `notificationService.js` stub for booking, payment, and reminder events.                                                                                                                         |
| **7** | **Tiers & Analytics**            | `SubscriptionTierConfig` seeded via `seedTiers.js`, centralized `GET /api/therapists/entitlements` paired with `useEntitlement` hook, and analytics overview backed by MongoDB aggregation pipelines.                                                                                                                     |

---

## Folder Structure

```text
Unfazed/
├── Unfazed-backend/
│   ├── src/
│   │   ├── config/          # db.js, razorpay.js
│   │   ├── controllers/     # auth, therapist, scheduling, client, note, payment, portal, analytics
│   │   ├── middleware/      # authMiddleware, entitlementMiddleware, errorHandler
│   │   ├── models/          # Therapist, Client, Session, SessionNote, Availability, Payment, SubscriptionTierConfig
│   │   ├── routes/          # Express route modules
│   │   ├── services/        # entitlementService, invoiceService, notificationService
│   │   ├── sockets/         # chatSocket.js
│   │   ├── utils/           # generateSlug.js, seedTiers.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── Unfazed-frontend/
    ├── src/
    │   ├── api/             # Axios instance
    │   ├── components/      # Layout, chat, common, payments
    │   ├── context/         # AuthContext
    │   ├── hooks/           # useEntitlement
    │   ├── pages/           # auth/, therapist/, client/
    │   └── routes/          # AppRoutes.jsx
    ├── .env.example
    ├── vercel.json          # SPA rewrite rule for /:slug routes
    └── package.json
```

---

## Environment Variables

### Backend (`Unfazed-backend/.env`)

| Variable                  | Description                                  | Example                                         |
| :------------------------ | :------------------------------------------- | :---------------------------------------------- |
| `PORT`                    | Server port                                  | `5000`                                          |
| `MONGO_URI`               | MongoDB Atlas or local connection string     | `mongodb+srv://<user>:<pass>@<cluster>/unfazed` |
| `JWT_SECRET`              | Secret key for signing 7-day JWTs            | _(strong random string)_                        |
| `CLIENT_URL`              | Allowed frontend origin for CORS & Socket.io | `http://localhost:5173`                         |
| `RAZORPAY_KEY_ID`         | Razorpay test/live key ID                    | `rzp_test_...`                                  |
| `RAZORPAY_KEY_SECRET`     | Razorpay test/live key secret                | `your_test_key_secret`                          |
| `RAZORPAY_WEBHOOK_SECRET` | Secret for HMAC-SHA256 webhook verification  | `your_webhook_secret`                           |

### Frontend (`Unfazed-frontend/.env`)

| Variable               | Description                                    | Example                     |
| :--------------------- | :--------------------------------------------- | :-------------------------- |
| `VITE_API_BASE_URL`    | Base URL of the backend API                    | `http://localhost:5000/api` |
| `VITE_RAZORPAY_KEY_ID` | Public Razorpay key ID (optional in demo mode) | `rzp_test_...`              |

---

## Local Setup

### Prerequisites

- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB instance)

### 1. Backend

```bash
cd Unfazed-backend
npm install
cp .env.example .env
```

Fill in `Unfazed-backend/.env`, seed the subscription tier configs once, and start the API:

```bash
node src/utils/seedTiers.js
npm run dev
```

API and Socket.io run on `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend

```bash
cd Unfazed-frontend
npm install
cp .env.example .env
```

Set `VITE_API_BASE_URL=http://localhost:5000/api` in `Unfazed-frontend/.env`, then start the dev server:

```bash
npm run dev
```

App runs on `http://localhost:5173`.

---

## Deployment

| Service      | Platform         | Steps                                                                                                                                                                                             |
| :----------- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Backend**  | Render / Railway | Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your live Vercel URL), `RAZORPAY_WEBHOOK_SECRET`, and `NODE_ENV=production`. Run `node src/utils/seedTiers.js` once against the production database. |
| **Frontend** | Vercel           | Set `VITE_API_BASE_URL` to your deployed backend URL ending in `/api`. `vercel.json` is already configured to rewrite SPA routes (`/:slug`, `/:slug/portal`) to `index.html`.                     |

---

## Known Limitations (Demo Scope)

This build covers core end-to-end workflows for a course/portfolio deployment. Before handling real patient data in production, the following would need to be added:

- **Client Portal & Socket.io auth:** Portal lookup currently uses `slug + email` without OTP/magic-link tokens, and chat rooms do not verify socket auth tokens or persist messages to MongoDB (history lives in memory).
- **Notifications:** WhatsApp/SMS/Email delivery in `notificationService.js` is intentionally stubbed to structured logs.
- **Extended M2–M4 scope:** Session packages (`3/6/12` bundles), one-off availability overrides/blocked dates, and structured intake + digital consent timestamps are not yet implemented.
