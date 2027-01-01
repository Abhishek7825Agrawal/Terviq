# Terviq Technologies — Production Deployment Runbook

This runbook documents the production configuration matrix, deployment procedure, operational limitations, and rollback process for the Terviq Technologies Next.js 16 + Neon PostgreSQL + Prisma 8 application.

---

## 1. Production Configuration Matrix

Never commit real credentials or `.env.local` to Git. Configure all secrets in your hosting platform's environment manager (or CI/release secrets).

| Variable | Purpose | Required / Optional | Phase | Where Configured | Validation Procedure |
| --- | --- | --- | --- | --- | --- |
| `DATABASE_URL` | Neon pooled PostgreSQL connection (`-pooler` hostname) for runtime ORM, `pg.Pool`, and `/api/health` | **Required** | Runtime | Hosting runtime secrets | `GET /api/health` returns `200` (`{"status":"ok"}`); use `sslmode=verify-full` where supported |
| `DIRECT_URL` | Neon direct PostgreSQL connection (non-pooler) for Prisma 8 CLI and migrations | **Required** (for migrations) | Release / CI | CI/CD release secrets | `node node_modules/prisma/dist/prisma.js migration status` reports `Up to date` |
| `APP_URL` | Public HTTPS application origin for strict same-origin mutation checks | **Required** | Runtime | Hosting runtime config | Set to `https://<your-domain>`; verify `POST /admin/auth/login` & `/portal/auth/login` from origin succeed (`200`) and cross-origin fails (`403`) |
| `NODE_ENV` | Enables Next.js production mode, `Secure` session cookies, and `Strict-Transport-Security` header | **Required** | Build & Runtime | Hosting platform default (`production`) | Inspect response headers for `Strict-Transport-Security` and `Set-Cookie` `Secure` flag |
| `RESEND_API_KEY` | Resend API key for enquiry notifications and client acknowledgements | **Optional** (required for email) | Runtime | Hosting runtime secrets | Submit a test enquiry on `/contact`; verify acknowledgement email delivery |
| `BUSINESS_NOTIFICATION_EMAIL` | Internal Terviq inbox receiving new enquiry alerts | **Optional** (required for email) | Runtime | Hosting runtime config | Verify internal alert arrives upon enquiry submission |
| `EMAIL_FROM` | Verified Resend sender address/domain | **Optional** (required for email) | Runtime | Hosting runtime config | Must match a verified domain/sender in Resend dashboard |

---

## 2. Step-by-Step Deployment Runbook

1. **Repository & Hosting Preparation:**
   - Commit all verified changes to `main` (verify `git ls-files | grep .env` lists only `.env.example`).
   - Connect repository to a Node.js-compatible host (e.g., Vercel Node.js runtime or containerized Node.js `next build` / `next start`). `.vercelignore` excludes local browser profiles and `qa-screenshots/`.
2. **Neon Database Setup:**
   - Provision/confirm production Neon project and obtain both the pooled (`-pooler`) and direct connection strings with `sslmode=verify-full` (or `sslmode=require`).
   - Enable Neon point-in-time recovery / automated backups per retention policy.
3. **Environment Variable Setup:**
   - Configure `DATABASE_URL`, `APP_URL` (`https://<domain>`), `NODE_ENV=production`, and Resend variables (`RESEND_API_KEY`, `BUSINESS_NOTIFICATION_EMAIL`, `EMAIL_FROM`) in the hosting environment.
   - Configure `DIRECT_URL` in the trusted release/CI step used for migrations.
4. **Prisma Migration Procedure:**
   - From a trusted release environment with `DIRECT_URL` set, run:
     - `npm run prisma:migrate`
     - `node node_modules/prisma/dist/prisma.js migration status` (confirm `Up to date` across all 7 migrations).
5. **Domain & HTTPS Configuration:**
   - Attach the production domain, verify TLS certificate provisioning, and enforce HTTPS redirects at the edge/load balancer.
6. **Admin Account Initialization:**
   - If the production database has no `AdminUser`, run `npm run admin:init` once against the production `DATABASE_URL` in a secure operator shell.
7. **First Deployment:**
   - Trigger `npm run build` and deploy (`npm run start` or platform serverless runtime).
8. **Post-Deployment Verification:**
   - `GET https://<domain>/api/health` → `200` with `Cache-Control: no-store` and `{"status":"ok","timestamp":"..."}`.
   - Verify HTTP security headers (`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, no `X-Powered-By`).
   - Verify public pages (`/`, `/services`, `/projects`, `/contact`), `/admin/login`, and `/portal/login`.
   - Perform responsive visual checks in Chrome at `390px`, `768px`, and `1440px`.
9. **Rollback & Recovery Procedure:**
   - **Application rollback:** Immediately promote/redeploy the previous known-good build artifact in the hosting platform.
   - **Database safety:** Do **not** run destructive down-migrations against Neon. All 7 applied migrations are strictly additive, preserving backward compatibility with prior schema revisions where possible; for data recovery, use Neon branch restore / point-in-time recovery.

---

## 3. Operational Limitations

- **In-Memory Rate Limiting:** `src/lib/admin/rate-limit.ts`, `src/lib/portal/rate-limit.ts`, and `src/lib/enquiries/rate-limit.ts` use process-local `Map` buckets. On single-instance Node (`next start`), limits are global; on multi-instance serverless deployments, limits apply per isolate until backed by a shared store (e.g., Redis).
- **Resend Email Notifications:** Currently unconfigured in `.env.example` / local dev; `/api/enquiries` persists enquiries safely and reports `"not_configured"` until `RESEND_API_KEY`, `BUSINESS_NOTIFICATION_EMAIL`, and `EMAIL_FROM` are set.
- **Cloudflare R2 Storage:** Intentionally postponed. `ProjectDeliverable` operates in metadata-only + versioning mode (`storageKey` and file metadata remain `NULL`) without upload/download endpoints.
- **Visual Browser Verification:** Automated headless browser screenshots at `390px`, `768px`, and `1440px` were not captured in the build environment because Chrome DevTools remote debugging was unavailable; local visual sign-off is recommended before DNS cutover.
- **Database Backup & Recovery:** Relies on Neon's managed backup / point-in-time recovery configuration rather than application-level dumps.
