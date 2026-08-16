# Shadi Hall Management System

A multi-tenant booking and billing platform for marriage hall (Shadi Hall) businesses in Pakistan. A Super Admin oversees all Hall Owners; each Hall Owner manages their own halls, bookings, customers, and billing.

See `docs` and the project plan for the full spec. This README covers local setup.

## Stack

Next.js (App Router, TypeScript) · PostgreSQL + Prisma · Tailwind CSS · Auth.js (Credentials/JWT)

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` — your PostgreSQL connection string (e.g. from [Neon](https://neon.tech))
   - `AUTH_SECRET` — generate with `openssl rand -base64 32`

3. Run migrations and seed sample data:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Seeded logins

| Role        | Email                 | Password      |
| ----------- | ---------------------- | ------------- |
| Super Admin | admin@shadihall.pk     | Admin@12345   |
| Hall Owner  | owner@shadihall.pk     | Owner@12345   |

Change these before deploying to production.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` / `npm run start` — production build/run
- `npm run db:migrate` — run Prisma migrations
- `npm run db:seed` — seed sample data
- `npm run db:studio` — open Prisma Studio to inspect data

## Project Structure

- `app/admin/**` — Super Admin panel (manage hall owners, cross-tenant bookings)
- `app/owner/**` — Hall Owner panel (halls, customers, bookings, calendar, extra charges, payments, invoices)
- `app/api/invoices/[bookingId]` — streams the generated A4 invoice as a PDF
- `components/pdf/invoiceDocument.tsx` — the invoice PDF layout (`@react-pdf/renderer`)
- `lib/` — Prisma client, auth config, validation schemas, business logic
- `prisma/schema.prisma` — data model

## Feature Status

- **Phase 1 — Core**: auth, roles, hall/customer/booking management, calendar, booking-conflict prevention. Done.
- **Phase 2 — Billing & Invoicing**: extra charges, payments (with overpayment guard), sequential per-owner invoice numbers, downloadable A4 PDF invoices. Done.
- **Phase 3 — Analytics & polish**: Super Admin and Hall Owner dashboards with charts/stats are live; deeper reports/exports still pending.
- **Phase 4 — Deployment & handover**: not started.

