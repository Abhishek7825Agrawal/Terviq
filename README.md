# Terviq Technologies

Website for Terviq Technologies, built with Next.js App Router, React, TypeScript, Tailwind CSS 4, and Lucide React.

## Getting started

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000). The enquiry page is at `/contact` and the privacy policy is at `/privacy-policy`.

## Available commands

- `npm.cmd run dev` starts the development server.
- `npm.cmd run lint` checks the project with ESLint.
- `npm.cmd run build` creates a production build.
- `npm.cmd start` serves the production build.
- `npm.cmd run prisma:emit` emits the typed Prisma contract artifacts after a contract change.
- `npm.cmd run prisma:migration:plan -- --name init` plans a Prisma 8 migration.
- `npm.cmd run prisma:migrate` applies planned migrations to the configured database.

## Enquiry database setup

The enquiry API uses Prisma ORM 8 and PostgreSQL 15 or later. Copy `.env.example` to `.env.local`, set `DATABASE_URL` to a PostgreSQL connection string, then emit the contract and plan the initial migration:

```powershell
npm.cmd run prisma:emit
npm.cmd run prisma:migration:plan -- --name init
```

Review the generated `migrations/app` operations before applying them. Then run:

```powershell
npm.cmd run prisma:migrate
```

Commit `src/prisma/contract.prisma`, its generated `contract.json` and `contract.d.ts`, and the reviewed migration files. For later contract changes, run `prisma:emit`, create and review a named migration plan, then run `prisma:migrate`. These commands need a configured PostgreSQL connection when planning/applying changes that inspect the database.

If `DATABASE_URL` is missing, the site still builds and the API returns a safe temporary-unavailable response for valid submissions. A database migration or persistence test has not been run until a real PostgreSQL instance is configured.

## Email notifications

Set `RESEND_API_KEY`, `BUSINESS_NOTIFICATION_EMAIL`, and `EMAIL_FROM` to enable notifications. `EMAIL_FROM` must be a sender verified with Resend. The enquiry is persisted before notification attempts; email failures do not undo it. With email settings absent, the API still saves the enquiry and reports that acknowledgement email is unavailable.

## Enquiry API safeguards

`POST /api/enquiries` validates and normalizes submitted data, accepts only configured service slugs, limits request bodies to 16 KiB, applies a five-request/15-minute in-process rate limit, checks a honeypot, and supports idempotency keys. The in-process rate limiter is per application instance; deployments with multiple instances should also enforce shared edge or gateway rate limits.

The public API has no endpoint for listing enquiries. Uploaded files are not accepted.
