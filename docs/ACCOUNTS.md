# Accounts and the soft sign-up gate

**Status: accounts are OFF** (`VITE_AUTH` unset). No account or email is ever needed to start or to use the free plan. Local data stays exactly as it is, and sync is opt-in.

## The soft sign-up card (`src/softGate.js`, `src/components/Account.jsx`)
- One gentle, dismissible sheet, "Make Softflow yours everywhere" (EN/FR/ES), with three benefits (reminders and backup across devices, your data stays yours, Plus and Pro features) and two buttons: **Create account** and **Maybe later**.
- Shown only on Home, **7 days** after the first launch (from the device marker, so reinstalling doesn't reset it) and from the **2nd session** (a session = a visit at least 30 minutes after the last one).
- After it shows or is dismissed: not again for **30 days**, and **never more than 3 times**.
- **Never** on period days (predicted or logged, including an open-ended log in its first days), never in Care/relief guides, never during onboarding, and never once signed in.
- A permanent **Profile → Plans & account → Sign in / create account** row. With accounts off, it explains that accounts are coming and that she never needs one.
- The rules are tested in `tests/pricing.test.mjs` (runs in `npm run build`).

## Auth scaffold (`src/auth.js`, Supabase)
Email magic link, Google and Apple sign-in. To switch on:
1. Create a Supabase project (EU or US region, your choice). Give me the **Project URL** and **anon key** → Vercel env vars `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then `VITE_AUTH=1`.
2. Supabase → Authentication → URL configuration: Site URL = your domain, plus redirect URLs `https://<domain>/?tab=profile` and the app scheme for Android/iOS deep links.
3. Email: turn on magic links and set up custom SMTP (for example Resend or Postmark) so emails come from your domain.
4. **Google:** a Google Cloud OAuth client (Web + Android), with its client ID and secret pasted into Supabase → Providers → Google.
5. **Apple:** Apple Developer account, a Services ID plus a Sign in with Apple key, pasted into Supabase → Providers → Apple. Apple sign-in is required on iOS if Google sign-in is offered there.
6. I then add `@supabase/supabase-js` and `connect-src https://<project>.supabase.co` to the CSP, a table for **end-to-end-encrypted** backups (the key is derived on the device and never sent), and the Paystack verify function and webhook.
7. Update the privacy policy (account email, encrypted backup) before turning it on.
