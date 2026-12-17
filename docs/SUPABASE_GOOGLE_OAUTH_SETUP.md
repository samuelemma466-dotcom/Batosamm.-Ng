# Supabase Google OAuth setup

The customer portal now starts Google OAuth through Supabase Auth. Complete this provider setup before enabling the new sign-in flow in production.

## 1. Create a Google OAuth web client

In Google Cloud Console:

1. Open the project used for Bato Sam.
2. Configure the OAuth consent screen and add the production website domain.
3. Create an OAuth client ID with application type **Web application**.
4. Add this exact Authorized redirect URI:

```text
https://hmxipypodquyodgwngjt.supabase.co/auth/v1/callback
```

5. Copy the OAuth Client ID and Client Secret. Do not commit them to Git or send them in chat.

## 2. Enable Google in Supabase

In Supabase Dashboard for project `hmxipypodquyodgwngjt`:

1. Go to **Authentication → Sign In / Providers → Google**.
2. Enable Google.
3. Enter the Google OAuth Client ID and Client Secret.
4. Save the provider settings.

## 3. Configure redirect URLs

Under **Authentication → URL Configuration**:

- Set Site URL to `https://batosamm-ng.onrender.com`.
- Add `https://batosamm-ng.onrender.com/**` to Redirect URLs.
- For local development, add `http://localhost:5173/**` if that is the Vite development origin.

If the live Render domain changes, update the Site URL and allow-list accordingly.

## 4. Test before removing Firebase

Test all of the following on a staging deployment:

- Google sign-in for a new customer.
- Google sign-in for an existing customer email.
- Email/password registration and login.
- Email confirmation if enabled.
- Sign-out and sign-in persistence after refresh.
- Profile creation and profile ownership.
- Admin/staff access only when the Supabase `profiles.role` record grants it.

Existing Firebase Auth users are not automatically migrated by enabling Google in Supabase. Plan identity linking or customer re-authentication and verify existing profile/order ownership before disabling or deleting Firebase.

## Current code status

- Google OAuth initiation: Supabase Auth.
- Customer email/password sign-in and registration: Supabase Auth.
- Customer sign-out: Supabase Auth.
- Firebase SDK removal and historical identity migration: pending verification.
- Provider credentials and database/RLS configuration: dashboard setup required.
