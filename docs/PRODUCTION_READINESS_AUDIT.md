# BATO SAM.NG — Production Readiness Audit

**Repository:** `samuelemma466-dotcom/Batosamm.-Ng`  
**Branch reviewed:** `main`  
**Audit date:** 17 December 2026  
**Review type:** Static source/configuration review. No application build, automated tests, live database inspection, or production login test has been run as part of this audit.

## Executive summary

BATO SAM.NG is an existing React 19 + TypeScript + Vite application with an Express server. It combines company information and service intake for CAC registration, Jovibe Code Tech Academy, DocuPrint, customer accounts, order tracking, staff/admin operations, a knowledge base, and a Gemini-powered assistant.

The repository has a substantial feature set, but **it is not safe to treat the current default branch as production-ready**. The most urgent problems are exposed AI credentials, weak client-side admin fallbacks, unauthenticated staff/knowledge-base API operations, and non-persistent operational records.

This review does not change any existing application code. Fixes should be implemented on a separate working branch, with tests and a staged release.

## Implementation update — 17 December 2026

A first remediation pass has been committed to the draft branch `chore/production-readiness-audit` and opened as PR #1. It has not been merged or deployed.

Completed in the branch:
- Removed client-side Gemini key state and browser-storage persistence; the server reads `GEMINI_API_KEY` from its private environment.
- Removed localStorage-only admin login fallbacks and stopped restoring admin UI access from local storage or Firebase customer profile roles.
- Staff knowledge-base APIs and staff AI chat mode now require a verified Supabase access token and a server-side role lookup using `SUPABASE_SERVICE_ROLE_KEY`.
- The knowledge-base client sends the staff access token; internal SOP fallback data is no longer bundled into the public browser app.
- Supabase and Firebase sessions are cleared during logout.
- Customer-submitted reviews are not automatically marked verified.
- Admission-letter name/course values are HTML-escaped.
- Added README, environment template, Render service secret declaration, and Bun-based GitHub Actions typecheck/build validation.

Validation: GitHub Actions run `50105397276` passed dependency installation, TypeScript validation, and production build.

Still requires owner/environment verification:
- The Firebase web API key is public configuration and must be a separate key restricted to the approved production domains and required Firebase APIs. Any key exposed in Git history must be rotated/restricted; removing its current source reference does not revoke old copies.
- Configure `SUPABASE_SERVICE_ROLE_KEY` in Render as a server-only secret.
- Verify the live Supabase `profiles.role` column cannot be modified by ordinary authenticated users, and review RLS and Storage policies. The Supabase account is not currently connected to this session, so live policies have not been inspected.
- The current review store, order/enrollment persistence, payment reconciliation, and customer-data retention still require durable backend implementation and testing.
- Official BATO SAM/Jovibe letterhead, signatory, pricing and operational details still need owner approval.

## P0 — Stop-ship security issues

### 1. Gemini API key is embedded in client-side source

- Initial evidence: `src/utils/coreConfig.ts` and the admin/assistant components exposed a Gemini key to the browser and stored it in local storage.
- Branch remediation: removed the Gemini-key browser state and local-storage dependency; the Express server reads `GEMINI_API_KEY` from its private environment only.
- Remaining risk: the Firebase web API key remains public client configuration and must be replaced with a separate, domain-restricted Firebase key. Any credential already exposed in Git history or deployed bundles must be rotated/restricted; removing a source reference does not revoke old copies.
- Required owner action: rotate/restrict the exposed Google key, review billing/activity, and configure the separate Firebase web key.

### 2. Admin authorization can be bypassed through client-side state

- Initial evidence: local account fallbacks in `src/components/AdminDashboard.tsx` and `src/App.tsx` trusted browser-stored roles; Supabase `user_metadata` could also be used as a role fallback.
- Branch remediation: local-only admin fallbacks have been removed; admin UI access no longer restores from local storage or customer/Firebase profile roles; Supabase Auth plus the `profiles.role` record is required.
- Remaining requirement: verify live database policies prevent ordinary users from changing `profiles.role`. The server-side staff APIs now use a server-only service-role key to read that role.

### 3. Staff knowledge and knowledge-base mutation endpoints are not protected

- Initial evidence: the knowledge-base and staff chat endpoints did not verify staff identity or role.
- Branch remediation: knowledge-base read/write/sync/export routes and staff chat mode now require a valid Supabase access token and a server-side `profiles.role` lookup using `SUPABASE_SERVICE_ROLE_KEY`. The frontend sends the access token; staff SOPs are removed from browser fallback data.
- Remaining requirement: configure the server-only key in Render and verify the live `profiles.role` policy before enabling production staff workflows.

### 4. Admission-letter endpoint interpolates untrusted values into HTML

- Initial evidence: query-string `name` and `course` were interpolated directly into the admission-letter HTML.
- Branch remediation: both values are length-limited and HTML-escaped before interpolation.
- Remaining requirement: add automated regression tests and review the letter's admission/payment authorization semantics.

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

- Initial evidence: browser-submitted reviews were stored in local storage and marked verified automatically.
- Branch remediation: legacy browser review flags are normalized to unverified, new submissions are unverified, and the section no longer claims all reviews are verified.
- Remaining requirement: persist reviews server-side, verify against completed orders/admissions, and add staff moderation before publication.

### 10. Customer identity data needs a privacy/security review

- Evidence: `UserAccount` includes identity-number, address, emergency-contact and verification fields; account/profile data is saved in browser local storage and synchronized to Supabase. Upload helpers request public URLs for uploaded files.
- Risk: sensitive identity and customer documents may be exposed through shared devices, browser scripts, public file links, or overly permissive database/storage policies.
- Required action: minimize collected data; define purpose, consent, retention and deletion rules; secure Supabase RLS and Storage policies; keep identity documents private; use signed, short-lived links where appropriate; restrict staff access; audit access; and obtain a competent Nigeria Data Protection Act compliance review. Do not claim statutory compliance until it has been assessed.

## P2 — Engineering and release quality

- Initial main-branch review found no README or CI workflow. The draft branch now adds a README, `.env.example`, and GitHub Actions typecheck/build workflow. A dedicated automated unit/integration test suite is still missing.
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
