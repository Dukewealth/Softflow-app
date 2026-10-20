# Softflow: getting into the App Store & Google Play

App id / bundle id: **app.softflow.cycle** (you can still change it before the first upload: `capacitor.config.json` → `appId`, `android/app/build.gradle` → `applicationId`/`namespace`, and the Xcode target's Bundle Identifier).
Version **1.0.1** (Android versionCode 2). Android minimum: **7.0 (API 24)**, the lowest Capacitor 8 supports.

## 0. Accounts (do these first, they take days)
1. ☐ **Apple Developer Program**, $99/year: https://developer.apple.com/programs/enroll/ (individual, or organization; organization needs a D-U-N-S number).
2. ☐ **Google Play Console**, $25 one-time: https://play.google.com/console/signup (identity verification can take a few days).
3. ☐ **New personal Play accounts must run a closed test with at least 12 testers opted in for 14 continuous days** before you can apply for production. Recruit the 12 now (friends with Android phones and a Gmail address).
4. ☐ **Registering as an organization?** You need a free **D-U-N-S number** (https://www.dnb.com/duns-number/get-a-duns.html, up to ~2 weeks). Apple requires it; Play asks for it on organization accounts.
5. ☐ Set a **support email**: put it in `src/components/brand.js` → `SUPPORT_EMAIL`, redeploy, and use it as the contact in both consoles. The /support page then shows a "Write to us" card.

## 1. Files in this folder
| What | Where |
|---|---|
| Listing copy (name, subtitle, short/full description, keywords, promo text, URLs) | `listing.md` |
| Age rating answers + reviewer note about the breast-exam drawings | `age-rating.md` |
| Apple App Privacy + Play Data safety answers | `privacy-answers.md` |
| Play Health apps declaration | `health-apps-declaration.md` |
| iPhone 6.9" screenshots, 1320×2868 | `screenshots/ios-6.9/` |
| iPhone 6.5" screenshots, 1284×2778 | `screenshots/ios-6.5/` |
| Play phone screenshots, 1080×1920 | `screenshots/android-phone/` |
| Play feature graphic, 1024×500 | `screenshots/feature-graphic-1024x500.png` |
| Play app icon, 512×512 | `screenshots/play-icon-512.png` |
URLs: privacy https://softflow-olive.vercel.app/privacy · support …/support · terms …/terms

## 2. Android / Google Play
Builds (already made): `/workspace/softflow-builds/softflow-1.0.1.apk` (release-signed v1+v2+v3, sideload to test; also at https://softflow-download.vercel.app), `softflow-1.0.1-debug.apk`, and `softflow-1.0.1-release.aab` (upload this). targetSdk **36**, minSdk 24 (Android 7.0).

**Upload key:** `/home/box/secrets/softflow-upload.jks`, alias `upload`, password in `/home/box/secrets/softflow-keystore.txt`. It is not in git. **Back up both files somewhere safe** (a password manager plus an offline copy). If you lose the upload key you can ask Google to reset it, but it takes time.

**Play App Signing (recommended, and required for new apps):** on first upload Play asks how to sign: choose **"Let Google manage and protect your app signing key"**. Google re-signs installs with its own app-signing key; your keystore is only the *upload key*. The upload certificate's SHA-256 is printed by
`keytool -list -v -keystore /home/box/secrets/softflow-upload.jks -alias upload` (you'll be asked for the password).

Steps:
1. Play Console → Create app → name "Softflow: Period & Cycle", App, Free, accept declarations.
2. Fill **App content**: privacy policy URL, ads (No), app access (no login), content rating (`age-rating.md`), target audience (16+/18+), data safety (`privacy-answers.md`), health apps (`health-apps-declaration.md`).
3. **Main store listing**: copy from `listing.md`, icon 512, feature graphic, 2–8 phone screenshots.
4. Testing → **Closed testing** → create track → upload the `.aab` → add your 12+ testers (email list or Google Group) → roll out. Testers opt in via the link. Keep ≥12 opted in for **14 days**.
5. Then Dashboard → **Apply for production** (answer the questions about your test), then release to production.
(Internal testing, up to 100 testers and instant, is handy for your own phone first.)

**Rebuilding later** (bump `versionCode` + `versionName` in `android/app/build.gradle` each upload):
```
cd softflow && npm run build && npx cap sync android
cd android && ./gradlew bundleRelease     # signs with /home/box/secrets/softflow-signing.properties
# or on another machine: SOFTFLOW_KEYSTORE=… SOFTFLOW_KEYSTORE_PASSWORD=… SOFTFLOW_KEY_PASSWORD=… ./gradlew bundleRelease
```
Needs Node 22+ (Capacitor 8 CLI) and **JDK 21** (Capacitor 8's Gradle plugin needs 21, not 17).

## 3. iOS / App Store (needs a Mac with Xcode 26+, or the cloud build in §4)
1. `git clone` the repo → `npm ci` → `npm run build` → `npx cap sync ios` → `npx cap open ios` (opens `ios/App/App.xcodeproj`; Swift Package Manager fetches the plugins).
2. Xcode → target **App** → *Signing & Capabilities*: tick *Automatically manage signing*, choose your Team. Bundle id `app.softflow.cycle`.
3. App Store Connect (https://appstoreconnect.apple.com) → My Apps → **+ New App** → iOS, name "Softflow: Period & Cycle", language English, bundle id app.softflow.cycle, SKU `softflow-1`.
4. In Xcode pick **Any iOS Device (arm64)** → **Product → Archive** → Organizer → **Distribute App → App Store Connect → Upload**.
5. Wait for processing (~15 min). TestFlight → add yourself as an internal tester and install via the TestFlight app.
6. App Store tab: paste the copy from `listing.md`, upload the 6.9" and 6.5" screenshots, set **Health & Fitness**, Age Rating (`age-rating.md`), **App Privacy → Data Not Collected** (`privacy-answers.md`), add the reviewer note, pick the build → **Submit for Review**.
Already set up: display name Softflow; camera/photo usage strings for the optional profile photo; `ITSAppUsesNonExemptEncryption = false` (no export-compliance prompt); `PrivacyInfo.xcprivacy` (UserDefaults CA92.1, no tracking, no data collected); icons for all sizes and a launch screen matching the intro's first frame.

## 4. iOS without a Mac (cloud)
**Option A: GitHub Actions** (`store/ci/ios.yml`). The push token here can't write workflow files, so first copy it to `.github/workflows/ios.yml` in the GitHub web editor (Add file → Create new file), commit, then run it from the Actions tab:
1. App Store Connect → Users and Access → Integrations → **App Store Connect API** → generate a key (role *App Manager*). Download `AuthKey_XXXX.p8` (one time only).
2. GitHub repo → Settings → Secrets → Actions, add: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8_BASE64` (`base64 -i AuthKey_XXXX.p8 | pbcopy`, or `base64 -w0` on Linux), `APPLE_TEAM_ID`.
3. Create the app record in App Store Connect (step 3 above), then Actions → **iOS TestFlight** → Run workflow. The build lands in TestFlight. macOS runner minutes are billed at 10× on private repos.
**Option B: Codemagic** (`codemagic.yaml`): connect the repo at codemagic.io, add an App Store Connect API key integration named `softflow_asc`, then start the `ios-release` workflow (500 free macOS minutes per month).

## 5. Behaviour differences in the native apps
- No service worker or install prompts; the web app is bundled inside (works offline from the first launch).
- Reminders are real local notifications: period (2 days before, 9:00), fertile window (start, 9:00), self-exam (4 days after the period, 10:00), all toggled in Profile.
- Haptics on key taps, native share sheet, external links in the in-app browser, backups and EPUBs saved through the share sheet, and the Android back button navigates inside the app.
