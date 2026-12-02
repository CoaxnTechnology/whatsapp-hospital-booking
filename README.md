# WhatsApp Multi-Hospital Appointment Platform

A multi-tenant SaaS where each hospital takes patient appointment bookings through its own
WhatsApp Business number. Built entirely in Next.js (App Router) — there is no separate backend
service; Route Handlers and Server Actions are the API layer.

## Branches

- **`main`** — stable baseline.
- **`dev`** — active development; all day-to-day work happens here and gets merged into `main`
  via pull request once stable.

## Stack

- **Next.js 16** (App Router, TypeScript, Server Actions + Route Handlers)
- **PostgreSQL + Prisma 7** (driver-adapter mode, `@prisma/adapter-pg`)
- **Auth.js (NextAuth v5)** — credentials login, JWT sessions carrying `role` + `hospitalId`
- **Tailwind CSS + shadcn/ui** (Base UI primitives) for the dashboard/admin UI
- **Redis + BullMQ** for appointment reminders and WhatsApp send retries
- **Docker Compose** for local Postgres + Redis

## Getting started

```bash
cp .env.example .env        # then fill in NEXTAUTH_SECRET / ENCRYPTION_KEY, see below
docker compose up -d        # Postgres on :5432, Redis on :6379
npm install
npm run db:migrate          # applies prisma/migrations, including the RLS policies
npm run db:seed             # demo hospital, doctors, schedules, and logins (see below)
npm run dev                 # http://localhost:3000
```

In a second terminal, run the background worker (reminders, send retries):

```bash
npm run worker
```

Generate real secrets instead of the placeholders in `.env.example`:

```bash
openssl rand -base64 32   # NEXTAUTH_SECRET
openssl rand -base64 32   # ENCRYPTION_KEY (must decode to exactly 32 bytes)
```

### Seeded logins

| Role | Email | Password |
|---|---|---|
| Super Admin | `superadmin@platform.test` | `SuperAdmin@123` |
| Hospital Admin (ABC Hospital) | `admin@abchospital.test` | `HospitalAdmin@123` |
| Receptionist (ABC Hospital) | `reception@abchospital.test` | `Receptionist@123` |

## Testing the WhatsApp booking flow right now

No Meta WhatsApp account is needed yet. Sign in and open **WhatsApp Simulator** in the sidebar
(`/dev/whatsapp-simulator`) — it's a chat UI that runs messages through the exact same
conversation engine, slot logic, and appointment service the real Meta webhook will use. Send
"Hi" and walk through booking, rescheduling, and cancelling an appointment; everything shows up
live on the hospital dashboard.

When real Meta test/production credentials are available: enter them on a hospital's
**Hospital Settings → WhatsApp Connection** page, set `WHATSAPP_PROVIDER=meta` in the environment,
and configure the webhook URL (`/api/whatsapp/webhook`) plus `WHATSAPP_WEBHOOK_VERIFY_TOKEN` /
`WHATSAPP_APP_SECRET` in the Meta app dashboard — no code changes are needed, since the
conversation engine only talks to a `WhatsAppAdapter` interface (`src/lib/whatsapp/adapter.ts`),
and the mock/Meta adapters are interchangeable behind it.

## Testing with a real WhatsApp number (Meta Cloud API test number)

Meta's WhatsApp Cloud API lets you message a **test phone number** from your own real WhatsApp,
with no business verification or app review, as long as:

1. The Meta app is in **Live mode** (not Dev mode — Dev mode silently drops real webhook
   deliveries even though the API test payload from the dashboard still "succeeds").
2. The app has a **Privacy Policy URL** set (this repo ships one at `/privacy-policy` for that
   purpose).
3. The WABA is actually **subscribed to the app's webhook** — the dashboard's "Subscribe" toggle
   alone is not always enough; if real messages never arrive at your webhook while the dashboard's
   "Send test payload" works, call `POST https://graph.facebook.com/v21.0/{waba-id}/subscribed_apps`
   with a valid access token.
4. Your own number is added as a **verified recipient** (test numbers only message an allow-list).
5. The access token is current — temporary tokens from the dashboard expire in ~24h
   (`code 190, Authentication Error` in the server logs means it's time to refresh and update the
   hospital's stored WhatsApp connection).

For local development, expose `localhost:3000` with a tunnel (e.g.
`cloudflared tunnel --url http://localhost:3000`) and use the printed `https://*.trycloudflare.com`
URL as the webhook callback in the Meta app dashboard — free quick tunnels issue a new random URL
each time they restart, so this is a dev-only convenience. In production, the app is deployed to a
real host with a permanent domain, and the webhook URL is configured once.

**Known Cloud API constraint:** interactive list messages (doctor/date/time pickers) are capped at
10 rows by the WhatsApp API itself; `src/lib/whatsapp/messages.ts` truncates to the first 10
(e.g. doctors, available dates, time slots) to respect that limit.

## Architecture notes

- **Multi-tenancy**: every tenant table carries `hospital_id`. Postgres Row-Level Security
  policies (`prisma/migrations/20261126052703_init/migration.sql`) enforce this at the database
  level as well, keyed off a `set_config('app.hospital_id', ...)` session variable — see
  `src/lib/db/tenant.ts` (`withTenant` / `withSuperAdminBypass`). The app connects as a
  **non-superuser** `app_runtime` Postgres role (`RUNTIME_DATABASE_URL`), because RLS is silently
  bypassed by superusers and table owners — migrations run under the owner role (`DATABASE_URL`).
- **Double booking**: prevented by a partial unique index,
  `(doctor_id, date, start_time) WHERE status <> 'CANCELLED'`, re-checked inside the same
  transaction that creates the appointment (`src/lib/services/appointment.service.ts`).
- **Idempotent webhooks**: `whatsapp_messages.message_id` is unique; a replayed Meta webhook
  delivery is a no-op (`src/lib/whatsapp/conversation-engine.ts`).
- **Conversation engine**: a single reusable state machine
  (`src/lib/whatsapp/conversation-engine.ts` + `src/lib/whatsapp/states/`), not per-hospital
  flows. State and in-progress selections persist in `whatsapp_conversations` per
  `(hospital_id, patient_mobile)`.
- **Manual and WhatsApp bookings share one code path**: both call
  `src/lib/services/appointment.service.ts#bookAppointment`.

## Project layout

```
prisma/                   schema, migrations (incl. RLS + double-booking index), seed script
src/
  app/
    (auth)/login/         sign-in
    dashboard/            hospital staff: appointments, doctors, patients, users, settings
    super-admin/          platform admin: hospitals, WhatsApp monitoring
    dev/whatsapp-simulator/  in-browser WhatsApp test chat
    api/                  NextAuth route, Meta webhook, available-slots, dev simulate endpoint
  components/
    ui/                   shadcn/ui primitives
    layout/, dashboard/   shared layout + dashboard components
  lib/
    auth/                 NextAuth config + role-based access helpers
    db/                   Prisma client singleton, tenant-scoping helpers
    services/              hospital/doctor/schedule/slot/appointment/patient/user services
    whatsapp/              adapter interface, mock + Meta adapters, conversation engine, states
    queue/                 BullMQ queues (reminders, send retries)
    validation/            zod schemas
  workers/index.ts         `npm run worker` entrypoint (shares all of src/lib)
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the app |
| `npm run worker` | Start the BullMQ worker process (reminders + retries) |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:seed` | Seed demo hospital/doctors/users |
| `npm run db:studio` | Prisma Studio |
| `npm run build` / `npm run start` | Production build / run |
| `npm run lint` | ESLint |

## What's out of scope (per the original spec)

Clinical records, prescriptions, pharmacy, lab, billing, insurance, inpatient/bed management, and
patient/doctor mobile apps are intentionally not implemented — this is an appointment booking and
scheduling platform, not a Hospital Management System.
