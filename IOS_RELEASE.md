# Softflow for iPhone — release guide

The iOS project lives in `ios/` (Capacitor 8, Swift Package Manager). Bundle ID `app.softflow.cycle` (same as Android), name **Softflow**, version **1.0.14**, build **15**. CI (`.github/workflows/ios.yml`) builds an unsigned simulator build on every push to `main` to prove it compiles. The signed TestFlight job runs only when you start it by hand with **testflight = true** and the Apple secrets exist.

## 0. Turn on the iOS workflow (one time, 1 minute)
The box's GitHub token can't create workflow files (it lacks the `workflow` scope), so the workflow is saved at `ci/ios.yml`. On github.com open Dukewealth/Softflow-app → **Add file → Create new file**, name it `.github/workflows/ios.yml`, paste the contents of `ci/ios.yml`, and commit to `main`. That first commit starts the unsigned compile check automatically. (Alternatively give the token the `workflow` scope and ask Grok Bot to push it.)

## 1. Enroll in the Apple Developer Program (organization) — $99/year
1. Get a free **D-U-N-S number** for your organization: https://developer.apple.com/enroll/duns-lookup/ (can take up to ~5 business days). The legal entity name must match your business registration.
2. Create/sign in with an Apple Account that has two-factor authentication on.
3. Enroll as **Organization** at https://developer.apple.com/programs/enroll/ (use the Apple Developer app on an iPhone if the web form fails). You need: legal entity name, D-U-N-S, a website on your domain, a work email, and authority to bind the org. Pay $99/year.
4. After approval, note your **Team ID**: https://developer.apple.com/account → Membership details.

## 2. Register the app
1. https://developer.apple.com/account/resources/identifiers → **+** → App IDs → App → Bundle ID (explicit) `app.softflow.cycle`. Tick **Push Notifications** only if you add remote push later (local reminders don't need it).
2. https://appstoreconnect.apple.com → Apps → **+ New App**: platform iOS, name **Softflow**, primary language English (add French and Spanish later), bundle ID `app.softflow.cycle`, SKU `softflow-ios`.
3. Fill App Privacy (health/cycle data stays on device; optional anonymous usage analytics), age rating, and category **Health & Fitness**.

## 3. Create an App Store Connect API key
1. App Store Connect → Users and Access → **Integrations → App Store Connect API** → Team Keys → **+**, role **App Manager**.
2. Download `AuthKey_XXXX.p8` (only downloadable once). Note the **Key ID** and **Issuer ID**.

## 4. Add GitHub secrets
Repo Dukewealth/Softflow-app → Settings → Secrets and variables → Actions → New repository secret:

| Secret | Value |
|---|---|
| `APPLE_TEAM_ID` | Team ID from step 1.4 |
| `ASC_KEY_ID` | Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_KEY_P8_BASE64` | `base64 -i AuthKey_XXXX.p8` output (one line) |
| `VITE_POSTHOG_KEY` | optional, same PostHog project key as the web app |

No certificate or provisioning-profile files are needed: the workflow uses Xcode automatic (cloud) signing with the API key.

## 5. Build and upload
1. GitHub → Actions → **iOS** → Run workflow → branch `main`, tick **testflight** → Run.
2. The first job compiles for the simulator; the second archives, signs and uploads. Build numbers are `15 + run number`, so each upload is unique.
3. After ~10–30 minutes the build appears in App Store Connect → TestFlight. Answer the export-compliance question if asked (the app declares no non-exempt encryption).

## 6. TestFlight
- **Internal testers** (up to 100 people on your team): add them in TestFlight → Internal Testing; they install the TestFlight app and get it immediately.
- **External testers** (up to 10,000): create a group, add the build, submit for Beta App Review (usually ~1 day), then share the public link.

## 7. App Store release
Add screenshots (6.9" and 6.5" iPhone, optional iPad 13"), description, keywords, support URL and privacy policy URL (https://softflow-olive.vercel.app), choose the build, and **Submit for Review**.

## Notes
- No Mac is required; everything builds on GitHub's macOS runners.
- Paid plans on iOS must use Apple in-app purchase (RevenueCat `VITE_RC_IOS_KEY`) — Paystack can't be used for digital features inside the iOS app.
- The app asks for Photo Library access only when choosing a profile photo, and for notification permission when you turn on reminders.
