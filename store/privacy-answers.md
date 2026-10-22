# Privacy answers (verified against the code, Oct 2026)

## What the app actually does on the network
Verified by searching all of `src/` and `index.html` for URLs and `fetch(`:
- `images.unsplash.com`, `images.pexels.com`: photos (plain GET image requests)
- `fonts.googleapis.com` / `fonts.gstatic.com`: fonts
- `covers.openlibrary.org`: book cover images
- `fetch()` is only used for files bundled in the app (`/books/*.json`, `/books/*.epub`)
- Every other domain (nhs.uk, acog.org, mayoclinic.org, who.int, fda.gov, standardebooks.org, gutenberg.org, openlibrary.org, commons.wikimedia.org, unsplash.com, pexels.com) is a **link the user taps**; it opens in the in-app browser.
- `eu.i.posthog.com` (+ `eu-assets.i.posthog.com` for its JSON config): **optional, anonymous usage analytics** (PostHog EU, `src/analytics.js`, docs/ANALYTICS.md). Web and **Android from 1.0.6**; iOS builds don't include the key yet. Sent only while "Share anonymous usage" is on (off by default in EU/UK time zones). Events: app opened, tab viewed, onboarding completed, guide/section opened, plans viewed, sign-up card shown/dismissed, with platform, language, app version, device model/OS/screen, and a random app-generated ID. No health data, name, photo, dates, IP (discarded), cookies or advertising ID.
- No crash reporting, ads SDKs, accounts or a backend.
- Storage: `localStorage` in the WebView (native: WKWebView / Android WebView) plus `UserDefaults` / SharedPreferences used internally by Capacitor and its plugins (declared in the privacy manifest).
- Native permissions: notifications, plus camera/photos only when she adds a profile photo (the photo is shrunk and kept in local storage; never uploaded). iOS usage strings: NSCameraUsageDescription, NSPhotoLibraryUsageDescription. Android: INTERNET, POST_NOTIFICATIONS, CAMERA (optional feature), VIBRATE, RECEIVE_BOOT_COMPLETED, WAKE_LOCK (reminders survive reboot). SCHEDULE_EXACT_ALARM is removed explicitly.

## Apple: App Privacy ("nutrition label")
- iOS builds don't ship the PostHog key yet → **Data Not Collected** still applies. When iOS gets analytics: declare **Product Interaction** (and **Device ID** for the random analytics ID), *not linked to the user*, *not used for tracking*, purpose **Analytics**, and add the same to `PrivacyInfo.xcprivacy`.
- Do you or your third-party partners collect data from this app (current iOS builds)? **No** → **Data Not Collected**.
  - Apple defines "collect" as transmitting data off the device in a way that lets you or partners access it for longer than needed to service the request. Health logs never leave the device, and image/font requests carry no user data.
- Tracking: **No**. `PrivacyInfo.xcprivacy`: NSPrivacyTracking=false, no tracking domains, no collected data types, UserDefaults reason CA92.1.

## Google Play: Data safety (from Android 1.0.6, which includes analytics)
- Does your app collect or share any of the required user data types? **Yes, collected** (not shared).
  - **App activity → App interactions**: collected, *not shared*, *processed ephemerally: No*, **optional** (users can turn it off: Profile → "Share anonymous usage"), purpose **Analytics**.
  - **Device or other IDs**: collected (random app-generated analytics ID, not the Android ID or advertising ID), optional, purpose **Analytics**.
  - Not collected: health & fitness, personal info, location, photos, messages, contacts, financial info.
  - PostHog is a *service provider* processing on our behalf, so this is "collected", not "shared".
- Is all user data encrypted in transit? **Yes** (HTTPS only)
- Do you provide a way for users to request that their data be deleted? **Yes**: Profile → Delete everything. Uninstalling the app also deletes it. There is no server copy.
- Resulting label: "No data shared with third parties · Data collected: App activity, Device or other IDs · Data is encrypted in transit · You can request that data be deleted · Data collection is optional".
- Up to 1.0.5 the answer was "No data collected". Health logs are still processed only on the device.
- Deletion: turning the switch off deletes the analytics ID on the device; for server-side events, users email support and we delete by ID in PostHog (or rely on the retention period set in docs/ANALYTICS.md).

## Other Play "App content" declarations
- Ads: **No ads**
- App access: **All functionality available without special access** (no login)
- Government app: No · Financial features: None · News app: No
- **Health apps declaration:** see `health-apps-declaration.md`
- Content rating: see `age-rating.md`
