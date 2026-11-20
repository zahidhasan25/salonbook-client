# SalonBook — Salon Appointment Booking Platform (Client)

SalonBook is a salon appointment booking platform. Customers explore salon services, request appointments online and pay for confirmed appointments through Stripe. Admins manage services, appointments, customers and payment transactions.

## Important Features

- Public home page with banner, featured services (live from the API), service categories and a Why Choose Us section
- Browse Services with search by name, category filter and price sorting (low → high / high → low)
- Protected service details page with appointment booking (date + predefined time slots + optional message)
- Real Better Auth authentication: email/password sign up & sign in, Google login, role-based redirect — session-cookie based (no token stored in localStorage). JWT is also available from the server (`GET /api/auth/token`, public keys at `/api/auth/jwks`) for API clients.
- Customer dashboard: overview stats, My Appointments (view details, cancel pending, Pay Now via Stripe Checkout), My Profile
- Admin dashboard: overview stats, Manage Services (add/edit with image file upload, delete, activate/deactivate), Manage Appointments (confirm/cancel), Manage Users (block/unblock), Transactions (read-only), My Profile
- Role-based route guards on the client, with server-side role verification on every protected API
- Toast notifications (no `alert()`), loading states, friendly error and empty states, fully responsive design

## Technology Stack

- Next.js 14 (App Router) + TypeScript + React 18
- Tailwind CSS 3
- REST API via `fetch` with `credentials: "include"` (Better Auth session cookie; no `Authorization` header)
- Stripe Checkout (redirect) — payment status is updated only by the verified Stripe webhook on the server

## Installation Instructions

```bash
git clone https://github.com/zahidhasan25/salonbook-client.git
cd salonbook-client
npm install
```

## How to Run the Project Locally

```bash
# 1. Copy the example env file and point it at the running server
cp .env.example .env.local

# 2. Start the development server (the API server must run on port 5000)
npm run dev

# 3. Open http://localhost:3000
```

Production build: `npm run build` then `npm start`.

## Required Environment Variables (names only — never actual secret values)

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the SalonBook API server (e.g. `http://localhost:5000/api`) |

All secrets (MongoDB URI, auth secret, Google OAuth, Stripe keys, ImgBB key) live only on the **server** — this client holds no secrets.

## Live Website Link

- Live site: https://salonbook-client-phi.vercel.app
- API server: https://salonbook-server-chi.vercel.app/api

## Deploy on Vercel (client)

1. Import the `salonbook-client` repo on Vercel (Add New → Project → Import).
2. Framework Preset: **Next.js** (auto-detected).
3. Environment Variable: `NEXT_PUBLIC_API_URL` = your Vercel server URL + `/api`,
   e.g. `https://salonbook-server-chi.vercel.app/api`.
4. Deploy. After both URLs exist, update the server's `CLIENT_URL` env var on
   Vercel to this site's URL and redeploy the server.

## Repository Links

- Client repository: https://github.com/zahidhasan25/salonbook-client
- Server repository: https://github.com/zahidhasan25/salonbook-server

## Admin Credentials (for evaluation)

Provided separately by the submitter — admin accounts are assigned securely and are never created through public registration.
