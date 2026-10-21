# Privacy answers (verified against the code, Oct 2026)

## What the app actually does on the network
Verified by searching all of `src/` and `index.html` for URLs and `fetch(`:
- `images.unsplash.com`, `images.pexels.com`: photos (plain GET image requests)
- `fonts.googleapis.com` / `fonts.gstatic.com`: fonts
- `covers.openlibrary.org`: book cover images
- `fetch()` is only used for files bundled in the app (`/books/*.json`, `/books/*.epub`)
- Every other domain (nhs.uk, acog.org, mayoclinic.org, who.int, fda.gov, standardebooks.org, gutenberg.org, openlibrary.org, commons.wikimedia.org, unsplash.com, pexels.com) is a **link the user taps**; it opens in the in-app browser.
- No crash reporting, ads SDKs, accounts or a backend. **Web only for now:** optional, anonymous usage analytics (PostHog EU, see docs/ANALYTICS.md). Native builds don’t include a PostHog key yet; when they do, declare "App interactions, not linked to the user, analytics, not tracking" in Play Data safety and the iOS privacy manifest.
- Storage: `localStorage` in the WebView (native: WKWebView / Android WebView) plus `UserDefaults` / SharedPreferences used internally by Capacitor and its plugins (declared in the privacy manifest).
- Native permissions: notifications, plus camera/photos only when she adds a profile photo (the photo is shrunk and kept in local storage; never uploaded). iOS usage strings: NSCameraUsageDescription, NSPhotoLibraryUsageDescription. Android: INTERNET, POST_NOTIFICATIONS, CAMERA (optional feature), VIBRATE, RECEIVE_BOOT_COMPLETED, WAKE_LOCK (reminders survive reboot). SCHEDULE_EXACT_ALARM is removed explicitly.

## Apple: App Privacy ("nutrition label")
- Do you or your third-party partners collect data from this app? **No** → **Data Not Collected**.
  - Apple defines "collect" as transmitting data off the device in a way that lets you or partners access it for longer than needed to service the request. Health logs never leave the device, and image/font requests carry no user data.
- Tracking: **No**. `PrivacyInfo.xcprivacy`: NSPrivacyTracking=false, no tracking domains, no collected data types, UserDefaults reason CA92.1.

## Google Play: Data safety
- Does your app collect or share any of the required user data types? **No**
- Is all user data encrypted in transit? **Yes** (all requests are HTTPS; no user data is sent)
- Do you provide a way for users to request that their data be deleted? **Yes**: Profile → Delete everything. Uninstalling the app also deletes it. There is no server copy.
- Resulting label: "No data collected · No data shared with third parties".
- Note: Play treats data processed only on the device as not collected, which applies here.

## Other Play "App content" declarations
- Ads: **No ads**
- App access: **All functionality available without special access** (no login)
- Government app: No · Financial features: None · News app: No
- **Health apps declaration:** see `health-apps-declaration.md`
- Content rating: see `age-rating.md`
