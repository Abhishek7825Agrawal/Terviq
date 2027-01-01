# Terviq Technologies

> **Innovating Technology. Securing Tomorrow.**

Official web platform, lead-management workspace, and client project delivery portal for **Terviq Technologies** — a software development, IT solutions, and cybersecurity agency serving India and international clients.

---

## Project Overview & Features

- **Public Agency Website:** Company profile, software development and cybersecurity service pages, technology stack showcase, portfolio case studies, and enquiry capture.
- **Enquiry & Lead Management (`/admin/enquiries`):** Server-validated enquiry intake (`POST /api/enquiries`), status tracking, internal notes, follow-up scheduling, and transactional enquiry-to-client conversion.
- **Admin Workspace & Analytics (`/admin`):** Business KPIs, enquiry conversion trends, project status/progress tracking, currency-separated budget overviews, client and project management, portal access provisioning, account/business settings, and audit history.
- **Client Portal (`/portal`):** Dedicated client authentication, isolated project dashboard, read-only milestone timelines, versioned deliverable review, deliverable approval, and revision request workflows.

---

## Technology Stack

- **Framework:** Next.js 16.5.3 (App Router, Turbopack)
- **UI:** React 19.3.1, TypeScript 5, Tailwind CSS 4.3.3, Lucide React
- **Database & ORM:** Neon managed PostgreSQL, Prisma ORM 8 (`@prisma/orm-postgres`), `pg` shared pool
- **Validation & Security:** Zod 4, Argon2id password hashing (`argon2`), strict same-origin mutation guards, HTTP security headers
- **Email (Optional / Configurable):** Resend

---

## Application Routes

### Public Website
- `/` — Homepage
- `/about` — Company overview
- `/team` — Leadership & engineering team
- `/services` and `/services/[slug]` — Software development & cybersecurity services
- `/projects` and `/projects/[slug]` — Portfolio & case studies
- `/technologies` — Technology capabilities
- `/contact` — Client enquiry form (`POST /api/enquiries`)
- `/privacy-policy` — Privacy policy

### Admin Panel (`/admin`)
- `/admin/login` — Admin authentication
- `/admin` — Business analytics dashboard (date filters, enquiry trends, project status, budgets by currency)
- `/admin/enquiries` and `/admin/enquiries/[enquiryNumber]` — Enquiry queue, status changes, internal notes, follow-ups, and Convert to Client
- `/admin/clients` and `/admin/clients/[clientId]` — Client directory, profile editing, linked projects, and Client Portal access provisioning
- `/admin/projects` and `/admin/projects/[projectId]` — Project directory, details, milestones, deliverables, and revision request review
- `/admin/settings/account` — Admin display name & password change (with current-password verification & session rotation)
- `/admin/settings/business` — Business profile configuration
- `/admin/settings/activity` — Paginated admin audit history

### Client Portal (`/portal`)
- `/portal/login` — Dedicated client authentication (separate from admin auth; no public self-registration)
- `/portal/dashboard` — Client project summary & upcoming deadlines
- `/portal/projects` and `/portal/projects/[projectId]` — Client-owned project details, read-only milestone timeline, deliverables, approval/revision actions, and revision history
- `/portal/profile` — Client profile details
- `/portal/settings` — Client password management

---

## Core Workflows

### 1. Enquiry Management
Public submissions to `POST /api/enquiries` enforce Zod validation, 16 KiB body size limits, honeypot checks, in-process rate limiting (5 requests per 15 minutes), and idempotency keys before persisting to Neon PostgreSQL. Admins manage status transitions (`EnquiryStatusChange`), internal notes, follow-ups, and atomic conversion to a `Client` record (`POST /admin/enquiries/[enquiryNumber]/convert`).

### 2. Client & Project Management
Converted or created clients receive server-generated `clientNumber` identifiers and optional single-account `ClientUser` portal access provisioned by an admin. Projects support server-generated `projectNumber` identifiers, status (`PLANNED`, `IN_PROGRESS`, `ON_HOLD`, `COMPLETED`, `CANCELLED`), progress (`0`–`100`), start/target dates, and optional budget + ISO 4217 currency code.

### 3. Project Milestones & Deliverables
Admins manage ordered `ProjectMilestone` records (status, dates, progress) and logical `ProjectDeliverable` versions grouped by `deliverableKey` (`v1`, `v2`, etc.).

> **Storage Note:** Cloudflare R2 private object storage is currently postponed. Deliverables operate in **metadata-only + versioning mode** (storage fields remain `NULL`, and file upload/download endpoints are intentionally not enabled).

### 4. Deliverable Approval & Revision Workflow
Clients can inspect deliverable versions for their own projects and either **Approve** an eligible deliverable (`reviewStatus = APPROVED`) or submit a **Revision Request**. Admins review requests (`IN_REVIEW`, `RESOLVED`, `DECLINED`) with responses. Resolving a revision request does not automatically approve the deliverable; a revised version can be published for fresh client review.

---

## Database Architecture (Prisma 8 + Neon)

- **Contract & Migrations:** Defined in [`src/prisma/contract.prisma`](src/prisma/contract.prisma) with emitted artifacts (`src/prisma/contract.json`, `src/prisma/contract.d.ts`) and additive migrations under `migrations/app/`.
- **Connections:**
  - `DATABASE_URL`: Neon pooled connection (`-pooler` hostname) used at runtime by Prisma and the shared `pg.Pool` ([`src/prisma/pool.ts`](src/prisma/pool.ts)).
  - `DIRECT_URL`: Neon direct connection (non-pooler) used by Prisma CLI and migrations.

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development (never commit `.env.local` or real secrets):

| Variable | Purpose | Required |
| --- | --- | --- |
| `DATABASE_URL` | Neon pooled PostgreSQL connection string | Yes |
| `DIRECT_URL` | Neon direct PostgreSQL connection string (for migrations) | Yes (for migrations) |
| `APP_URL` | Public origin for same-origin checks (`http://localhost:3000` locally, `https://...` in production) | Yes |
| `RESEND_API_KEY` | Resend API key for enquiry notifications | Optional |
| `BUSINESS_NOTIFICATION_EMAIL` | Internal inbox for new enquiry alerts | Optional |
| `EMAIL_FROM` | Verified Resend sender address | Optional |
| `NODE_ENV` | Runtime mode (`production` enables HSTS & `Secure` cookies) | Platform-managed |

---

## Local Development

```powershell
npm.cmd install
Copy-Item .env.example .env.local
# Configure DATABASE_URL, DIRECT_URL, and APP_URL in .env.local
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available npm Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create the production build
- `npm run start` — Serve the production build
- `npm run lint` — Run ESLint
- `npm run admin:init` — Create an initial `AdminUser` interactively in the database
- `npm run prisma:emit` — Emit typed Prisma 8 contract artifacts after schema edits
- `npm run prisma:migration:plan -- --name <name>` — Plan an additive migration
- `npm run prisma:migrate` — Apply planned migrations to Neon

---

## Admin Initialization

To provision the first admin user in a new environment, run the interactive initializer (requires `DATABASE_URL` and an interactive terminal for hidden password input):

```powershell
npm.cmd run admin:init
```

---

## Health Check Endpoint

`GET /api/health` runs in the Node.js runtime with `Cache-Control: no-store`, performs a lightweight PostgreSQL connectivity check, and returns:
- `200 OK` (`{"status":"ok","timestamp":"..."}`) when healthy
- `503 Service Unavailable` when the database is unreachable (without exposing credentials or internal error details)

---

## Production Deployment Runbook

See [`docs/PRODUCTION_DEPLOYMENT_RUNBOOK.md`](docs/PRODUCTION_DEPLOYMENT_RUNBOOK.md) for the complete Production Configuration Matrix, step-by-step deployment checklist, post-deployment verification, and rollback/recovery procedure.

---

## Security & Operational Limitations

- **Session Isolation:** Admin sessions (`/admin` cookie path) and Client Portal sessions (`/portal` cookie path) are completely separate, use 32-byte opaque tokens stored as SHA-256 hashes, `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- **Same-Origin Enforcement:** All state-changing admin, portal, and API endpoints validate request origin against `APP_URL`.
- **In-Memory Rate Limiting:** Login and enquiry rate limiters use process-local `Map` buckets; in multi-instance serverless deployments, rate limits apply per instance until backed by a shared store (e.g., Redis).
- **Resend & R2:** Email notifications remain disabled (`"not_configured"`) until Resend variables are set, and file upload/download remains disabled until Cloudflare R2 storage is configured.
