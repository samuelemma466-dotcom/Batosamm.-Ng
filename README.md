# BATO SAM.NG

BATO SAM.NG is a multi-service digital business platform for the BATO SAM brand. The current application includes:

- CAC business registration intake and support
- Jovibe Code Tech Academy enrollment workflows
- DocuPrint order intake and production workflows
- Customer-facing account and order experiences
- Staff/admin operations and a knowledge-base assistant

## Technology

- React 19 + TypeScript + Vite
- Express API server
- Supabase Auth, PostgreSQL, Storage and Realtime integrations
- Firebase Authentication / Google sign-in integration
- Server-side Gemini AI proxy

## Local development

Requirements: Bun (recommended; the repository includes `bun.lock`) and a supported Node.js runtime.

1. Copy `.env.example` to `.env`.
2. Fill in the required environment values. Never commit `.env` or real credentials.
3. Install dependencies and start the app:

```bash
bun install --frozen-lockfile
bun run dev
```

The development server uses the Express/Vite integration defined in `server.ts`.

## Validation and production build

```bash
bun run lint
bun run build
```

The GitHub Actions workflow runs the same typecheck and production build on pushes to the production-readiness branch and on pull requests to `main`.

## Environment variables

| Variable | Where it is used | Required for |
|---|---|---|
| `GEMINI_API_KEY` | Express server only | Live Gemini AI responses |
| `VITE_SUPABASE_URL` | Browser build and server | Supabase project connection |
| `VITE_SUPABASE_ANON_KEY` | Browser build and server | Supabase client authentication and RLS-protected access |
| `SUPABASE_SERVICE_ROLE_KEY` | Express server only | Trusted staff-role lookup |
| `VITE_FIREBASE_API_KEY` | Browser build | Firebase Auth; restrict by production referrer and required APIs |

**Never place `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` in a `VITE_*` variable.** Vite-prefixed variables are included in the browser bundle. The Supabase service-role key bypasses RLS and must remain server-only.

Staff-only API routes verify the Supabase access token and then read the user's role from the `profiles` table using the server-only service-role key. The `profiles.role` field must not be writable by ordinary authenticated users. Confirm the live RLS policies before production release.

## Deployment

The repository currently includes a Render web-service blueprint in `render.yaml`. The production build creates the static frontend and bundles the Express server into `dist/server.cjs`.

Before deploying:
- Configure every required secret in the hosting provider's environment settings.
- Keep the Supabase service-role key server-only.
- Confirm the Supabase `profiles` table and role policies are correct.
- Confirm Storage bucket privacy and row-level security policies.
- Configure Firebase authorized domains and API-key restrictions.
- Verify the Gemini key is restricted and has appropriate quotas.
- Use a staging environment and test sign-in, order creation, uploads, payments, staff routes, and recovery before launch.

The Netlify configuration is currently a static SPA configuration and does not itself host the Express API. If using Netlify for the frontend, deploy the API separately and configure the frontend API origin; do not assume the static rewrite runs Express routes.

## Security and operational notes

- Browser local storage is not an authentication authority.
- Customer-submitted reviews are unverified until checked against a real order or enrollment record.
- Staff knowledge-base endpoints and staff AI mode require server-verified staff authorization.
- Do not process real customer identity documents or payments until database persistence, RLS, Storage access, backups, and payment reconciliation have been reviewed.
- Rotate any credential that has been committed to source control or exposed in a browser bundle. Removing a credential from the latest commit does not revoke copies in Git history or deployed assets.
