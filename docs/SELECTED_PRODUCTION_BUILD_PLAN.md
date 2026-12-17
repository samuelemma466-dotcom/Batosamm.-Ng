# BATO SAM — Selected Production Build Plan

**Approved scope:** stages 1, 2, 4, 5, 6, 7 and 8. Stage 3 (CAC registration workflow expansion) is intentionally outside this implementation round.

**Product priority:** DocuPrint / printing operations. Preserve the existing Bato brand, React + TypeScript + Express stack, and the existing Supabase database. Do not replace the database or rebuild the application from a starter template.

## Work completed in this pass

- Removed the client-side timer that advanced print jobs from awaiting approval to ready without any staff action.
- Removed the fake `DIRECT-TEST-PRN` reference. New submissions receive a Bato print-order reference and are explicitly described as awaiting payment verification.
- Removed the false “paid via bank transfer” statement from the WhatsApp order message. The customer message now states that payment has not been confirmed and displays the NGN estimate.
- A failed source-document upload now blocks order submission instead of silently continuing with an order that has no production file.
- The customer success state now requires the existing Supabase order insert to succeed.
- Failed order submission now displays an actionable error to the customer.
- Order records are cached in local storage only after Supabase confirms the insert; the browser cache is not treated as the authoritative record.

## DocuPrint — priority build

### Customer order journey
1. Service selection: print, scan, typing/typesetting, graphic design, large format, cards and finishing.
2. Document intake with strict file type, file size and upload validation.
3. Preflight: actual PDF page count where supported, page dimensions, orientation, bleed, resolution warnings, missing fonts/links where detectable, and a clear “customer approval required” state.
4. Quote: server-authoritative NGN pricing with an itemised breakdown, quantity tiers, finishing, delivery and any approved discount. Do not trust a browser-calculated total.
5. Checkout: create an unpaid order, then attach payment reference/proof. Do not label a transfer as paid until a staff member verifies it or a trusted payment provider confirms it.
6. Proofing: private proof link, revision notes, client approval/rejection and immutable approval timestamps.
7. Production: staff assignment, queue priority, work stages, due date, machine/workstation, materials, quality checks and completion evidence.
8. Fulfilment: pickup/dispatch, delivery reference, recipient confirmation and close-out.
9. Customer tracking: read the real order and milestone history from the database; never simulate progress in the browser.

### Staff production workspace
- Work queue with filters for new, awaiting payment, payment review, prepress, awaiting client approval, approved, in production, quality check, ready, dispatched, completed, cancelled and on hold.
- Order detail panel with customer contact, source file, print specification, price breakdown, payment state, proof history, internal notes, assigned operator and audit trail.
- Explicit role permissions: administrator, production manager, designer/prepress, print operator, cashier and customer support. Least privilege by default.
- Controlled transitions with required fields (for example, a proof approval before production, and a QC result before ready-for-pickup).
- No destructive 48-hour purge of business orders, payment records, receipts, proof approvals or audit events.

### Data and file protection
- Inspect the existing live `orders` schema and RLS before writing migrations. Do not assume the current schema or silently create a parallel order table.
- Add normalized print specifications, payment events, status history, proof/revision events and staff assignments only after schema inspection.
- Store original customer documents, payment evidence and proofs in private Storage buckets. Use short-lived signed URLs; never expose identity/payment files through public URLs.
- Keep customer ownership enforced with RLS and staff operations enforced server-side.
- Make order creation idempotent and use database-generated timestamps/IDs where the current schema permits.
- Establish backup and restore checks before launch.

## Other selected stages

### Stage 1 — Security and authentication
- Finish Supabase role/RLS review, staff session handling, ownership checks, upload validation, rate limiting and secret rotation.
- Remove every client-side role or local-storage value as an authorization source.
- Add an audit trail for privileged changes.

### Stage 2 — Database and data integrity
- Inspect the existing database before any schema change.
- Standardize durable customer, order, payment, enrollment, review and notification records.
- Add constraints, indexes, safe migrations, backup/restore and no-silent-fallback behaviour for business-critical writes.

### Stage 4 — Jovibe Academy
- Persist applications, student records, attendance, course progress, fees, receipts and certificate issuance.
- Reconcile all Academy copy, pricing and admission documents against owner-approved facts before issuing official documents.

### Stage 6 — Admin and staff command centre
- Build role-specific dashboards, real queue counts, search, filters, staff assignment, activity history and operational reporting.
- Remove fake/demo metrics and local-only business state.

### Stage 7 — Payments, receipts and notifications
- Separate order creation, payment initiation, proof submission, verification, refund and reconciliation states.
- Integrate a trusted provider only after the owner selects and configures one; manual transfer remains pending until staff verification.
- Generate receipts from persisted, verified payment events. Notifications must not imply payment or fulfilment that has not happened.

### Stage 8 — UI/UX and mobile optimisation
- Preserve Bato identity while standardising typography, spacing, contrast, responsive tables, mobile navigation and accessible form states.
- Make the DocuPrint customer journey usable on narrow mobile screens, including upload, quote, proof review, payment evidence and tracking.
- Add loading, empty, error, offline and success states; avoid fake metrics and decorative controls without working actions.

## Release gates

- Live Supabase project connected and schema/RLS/Storage inspected.
- Existing orders and customer data preserved; migrations reviewed before execution.
- Server-side prices and payment state verified.
- Customer cannot read another customer's orders or private files.
- Staff can only perform actions allowed by their role.
- Automated tests cover order creation, duplicate submission, failed upload, payment verification, proof approval, status transitions and customer ownership.
- CI passes, staging smoke tests pass, backups restore successfully, and owner approves all prices, service terms, delivery charges and payment instructions.

## Known blocker

The Supabase project is not connected to this ChatGPT session yet. Therefore live table definitions, RLS policies, Storage buckets and current production records cannot be inspected. No production database migration or deployment should be run until that inspection is complete.
