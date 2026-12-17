# Supabase Google OAuth and customer authentication

Bato Sam customer authentication now uses Supabase Auth. Firebase Auth has been removed from the application source and package manifest. Existing Firebase accounts are not automatically copied to Supabase; customers must use Google sign-in or re-register/reset their password after the new provider is configured.

## 1. Create the Google OAuth web client

In Google Cloud Console:

1. Open the Google Cloud project used for Bato Sam.
2. Configure the OAuth consent screen and add the production website domain.
3. Create an OAuth client ID with application type **Web application**.
4. Add this exact Authorized redirect URI:

```text
https://hmxipypodquyodgwngjt.supabase.co/auth/v1/callback
```

5. Copy the OAuth Client ID and Client Secret. Keep the secret in your password manager; do not commit it to Git or send it in chat.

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

## 4. Complete the first owner/admin account

New Supabase Auth users receive the `client` role automatically. After the owner signs in successfully, a trusted project owner must promote that exact profile to `admin` in Supabase SQL Editor. Never grant admin by browser metadata or a hardcoded email rule.

Example after confirming the exact account email:

```sql
update public.profiles
set role = 'admin'
where lower(email) = lower('CONFIRMED_OWNER_EMAIL');
```

Replace the placeholder only in the Supabase SQL Editor after verifying the account email. Do not expose the admin role field in customer profile forms.

## 5. Security settings

In Supabase Authentication settings:

- Enable leaked-password protection.
- Keep email confirmation enabled if that matches the business onboarding process.
- Set the production Site URL and redirect allow-list as above.

## 6. Migration and testing

Existing Firebase Auth identities are not automatically migrated. A Google user can authenticate to Supabase with the same Google account, but their Supabase user ID will be different. Email/password users need a planned password reset or re-registration flow. Preserve existing customer/order ownership before deleting the old Firebase project.

Test on staging:

- New Google sign-in.
- Email/password sign-up and sign-in.
- Email confirmation, if enabled.
- Sign-out and session persistence after refresh.
- Profile creation with default `client` role.
- Staff access only when the server-side `profiles.role` record authorises it.
- Private customer file upload and signed receipt preview.

## Wallet and printing backend

The Batosamdg Supabase project has migrations for owner-scoped profiles/orders, private `customer-files` storage, deposit requests, an append-only wallet ledger, staff deposit review, database-backed print pricing and atomic wallet-funded print order creation.

Deposits remain pending until staff approve them. Only approval writes a wallet credit. Print orders use a server-side price calculation and a single database transaction that creates the order and debits the wallet. Do not mark deposits as paid manually in browser state.
