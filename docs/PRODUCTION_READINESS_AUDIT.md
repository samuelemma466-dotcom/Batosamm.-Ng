# BATO SAM.NG — Production Readiness Audit

**Repository:** `samuelemma466-dotcom/Batosamm.-Ng`  
**Branch reviewed:** `main`  
**Audit date:** 17 December 2026  
**Review type:** Static source/configuration review. No application build, automated tests, live database inspection, or production login test has been run as part of this audit.

## Executive summary

BATO SAM.NG is an existing React 19 + TypeScript + Vite application with an Express server. It combines company information and service intake for CAC registration, Jovibe Code Tech Academy, DocuPrint, customer accounts, order tracking, staff/admin operations, a knowledge base, and a Gemini-powered assistant.

The repository has a substantial feature set, but **it is not safe to treat the current default branch as production-ready**. The most urgent problems are exposed AI credentials, weak client-side admin fallbacks, unauthenticated staff/knowledge-base API operations, and non-persistent operational records.

This review does not change any existing application code. Fixes should be implemented on a separate working branch, with tests and a staged release.

## P0 — Stop-ship security issues

### 1. Gemini API key is embedded in client-side source

- Evidence: `src/utils/coreConfig.ts` defines a default Gemini key in the frontend bundle and `initBatoCore()` copies it into browser local storage.
- Risk: anyone who can load the public application or inspect the public repository can retrieve and reuse the key, potentially causing unauthorized API usage and charges.
- Required action: revoke/rotate the exposed key in Google AI Studio / Google Cloud; remove it from source and browser storage; use only a server-side environment variable; add API restrictions and usage limits; review billing and key activity. Treat the old key as compromised.
- Also check historical commits and deployed bundles/caches; deleting the current source line does not invalidate a key already exposed.

### 2. Admin authorization can be bypassed through client-side state

- Evidence: `src/utils/userSession.ts` — `loginUser()` stores the matched user without verifying `passwordInput`; `src/components/AdminDashboard.tsx` — the fallback login path authorizes a locally stored admin/staff profile without password verification; `src/App.tsx` — the admin overlay has a similar local-storage fallback and the dashboard gate trusts local storage role values.
- Risk: browser storage and client-side code are user-controlled. A visitor can alter local storage or browser state to impersonate an administrator in the UI. Client-side route checks do not secure API operations.
- Required action: make Supabase Auth (or another trusted server-side identity provider) the only supported login path; validate roles from a trusted database record on the server; remove local-only admin/staff fallbacks; never accept a role from local storage as proof of authorization; invalidate existing sessions after migration.

### 3. Staff knowledge and knowledge-base mutation endpoints are not protected

- Evidence: `server.ts` exposes `GET /api/knowledge-base`, `POST /api/knowledge-base/sync`, `POST /api/knowledge-base/article`, `DELETE /api/knowledge-base/article/:id`, `POST /api/knowledge-base/ingest`, and `GET /api/knowledge-base/export` without an authentication/authorization middleware. `POST /api/chat` accepts a caller-controlled `mode`, including `staff`, and the knowledge-base response includes all articles rather than filtering staff-only material.
- Risk: unauthenticated callers may read internal staff procedures and modify/delete content used by the public AI assistant.
- Required action: protect every staff/admin route with server-verified identity and role checks; filter knowledge-base results by audience on the server; never trust a client-supplied `mode: "staff"`; audit access to staff content; apply input validation and request size limits.

### 4. Admission-letter endpoint interpolates untrusted values into HTML

- Evidence: `server.ts`, `GET /api/academy/admission-letter` (around lines 1301–1446), inserts query-string `name` and `course` directly into an HTML response.
- Risk: crafted values may inject markup or script into the generated page (reflected XSS).
- Required action: escape all HTML output, validate length and allowed characters, use a safe templating approach, and add regression tests for script/attribute injection.

## P1 — Data integrity and production reliability

### 5. Operational records are not durably stored

- Evidence: `server.ts` declares an in-memory `mockDatabase` for enrollments and print jobs; enrollment records are pushed into that object. The knowledge base is also written to `knowledge_base.json` in the process working directory.
- Risk: in-memory records disappear on process restart or redeploy. A local file is not a reliable shared database on a hosted deployment unless persistent storage is explicitly provisioned.
- Required action: persist orders, enrollment records, payment verification, staff assignments, status history, and knowledge-base changes in PostgreSQL/Supabase; add migrations, constraints, indexes, backups, and restore testing. Treat local storage only as a temporary client cache.

### 6. Supabase environment-variable names do not line up consistently

- Evidence: `render.yaml` defines `VITE_SUPABASE_ANON_KEY`; the server-side Supabase initializer in `server.ts` looks for `SUPABASE_KEY` or `VITE_SUPABASE_KEY` before using a source-code fallback.
- Risk: the deployed server may ignore the Render variable and silently use the bundled fallback key, leading to confusing configuration and weaker key management.
- Required action: standardize server-only and browser-public variable names; use the publishable/anon key only in the browser with strict RLS; keep any privileged server secret server-only; fail startup clearly when required production configuration is absent.

### 7. Deployment configuration is ambiguous

- Evidence: `render.yaml` configures a Node web service running the Express server; `netlify.toml` configures a static publish from `dist` with a catch-all SPA rewrite.
- Risk: a static Netlify deployment does not run the Express API. Client requests to `/api/*` will not be served by the Express process under that configuration.
- Required action: choose one production topology. For Render, deploy the Node service and configure a persistent database; for Netlify, move API routes to supported serverless functions or a separate backend and configure the API origin. Document staging and production environments.

### 8. Academy branding and pricing are inconsistent

- Evidence: `server.ts` enrollment/admission routes still contain Vanguard Tech Academy copy, sample director/signatory details, and USD tuition figures, while current BATO SAM client-facing content describes Jovibe Code Tech Academy with free tuition and NGN certificate/lab fees.
- Risk: customers may receive inaccurate or misleading admission records, fees, school identity, or signatory details.
- Required action: replace legacy content with approved BATO SAM/Jovibe facts; maintain a single server-owned service/pricing catalogue; obtain company-owner approval for all prices, timelines, addresses, hours, contacts, and legal wording before release.

### 9. Reviews can be self-labelled as verified

- Evidence: `src/components/ClientTestimonialsSection.tsx` stores reviews only in local storage and sets `verified: true` for every submitted review; the UI labels the section “Verified Client Reviews”.
- Risk: a visitor can create an unverified review and label it verified, and reviews are not shared reliably between devices.
- Required action: store submissions server-side; default them to pending; verify against a completed order/admission record; require moderation before publication; display “verified” only after server-side verification.

### 10. Customer identity data needs a privacy/security review

- Evidence: `UserAccount` includes identity-number, address, emergency-contact and verification fields; account/profile data is saved in browser local storage and synchronized to Supabase. Upload helpers request public URLs for uploaded files.
- Risk: sensitive identity and customer documents may be exposed through shared devices, browser scripts, public file links, or overly permissive database/storage policies.
- Required action: minimize collected data; define purpose, consent, retention and deletion rules; secure Supabase RLS and Storage policies; keep identity documents private; use signed, short-lived links where appropriate; restrict staff access; audit access; and obtain a competent Nigeria Data Protection Act compliance review. Do not claim statutory compliance until it has been assessed.

## P2 — Engineering and release quality

- No repository `README.md`, automated test script, test suite, or CI workflow was found in the reviewed main-branch tree. Add local setup instructions, required environment variables, test/build commands, and CI checks.
- Major UI modules are large single files (for example, the admin dashboard and PrintHub). Split business logic/data access from presentation and lazy-load major workspaces to improve maintainability and load performance.
- The service worker is network-only; its offline failure response does not provide an offline-ready application shell. Decide whether offline mode is a supported product requirement and implement/test it explicitly.
- Add structured server logs, request correlation IDs, error monitoring, backups, health checks, rate-limit protection that trusts only configured proxy headers, and documented incident/key-rotation procedures.
- Validate all server inputs with schemas and enforce limits on string lengths, arrays, uploaded files, MIME types and file sizes. Avoid relying on regex-based HTML sanitization as the primary security control.

## Recommended implementation order

1. **Contain credentials:** rotate the exposed Gemini key; remove the key from frontend code and local storage; inspect API usage/billing.
2. **Secure the perimeter:** implement server-side identity and role checks; close public staff/knowledge-base operations; fix the admission-letter XSS; configure request validation and rate limits.
3. **Protect and persist data:** define Supabase schema/RLS/storage policies; migrate orders, enrollments, reviews, and knowledge-base writes to durable tables; add backup/restore procedures.
4. **Make the product truthful:** reconcile Academy brand, admission documents, prices, terms, contact information, and review verification.
5. **Release engineering:** choose a deployment topology; add tests, CI, environment validation, staging deployment, end-to-end checks, and a rollback plan.
6. **Production launch:** verify domain/DNS/TLS, transactional email/WhatsApp workflows, payment reconciliation, privacy/legal pages, analytics and monitoring before directing customers to the application.

## Release decision

**Current recommendation: do not use the current main branch for real customer identity data, admin operations, or production order processing until P0 and P1 issues are fixed and verified.**

No files on `main` were changed by this audit. This document is a review artifact only; all source-code fixes should be made on a dedicated branch and tested before merging.
