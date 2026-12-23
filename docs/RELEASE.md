# Release

Every release: **checks → version bump (if native changed) → web deploy → verify → native builds → download site → commit & push.**

> **Secrets:** the Android upload keystore and its passwords are in `/home/box/secrets/` (`softflow-upload.jks`, `softflow-keystore.txt`, `softflow-signing.properties`). They are not in git. Never print, paste or commit them. Back them up in a password manager plus an offline copy.

## 1. Version bump
Keep these four in step (e.g. 1.0.2 → 1.0.3):

| Where | Field |
|---|---|
| `package.json` | `version` (Profile footer shows it) |
| `android/app/build.gradle` | `versionName` and **`versionCode` +1** (Play rejects reused codes) |
| `ios/App/App.xcodeproj/project.pbxproj` | `MARKETING_VERSION` (build number is set by CI) |
| `/workspace/sf-dl/index.html` | "Version x.y.z" and the APK size text |

Web-only changes don't need a bump.

## 2. Web deploy (Vercel)
```bash
npm run build                 # must print "Security headers OK"
node scripts/check-images.mjs
npx vercel --prod --yes       # production: https://softflow-olive.vercel.app
```
Verify:
```bash
curl -sI https://softflow-olive.vercel.app/ | grep -iE "content-security|strict-transport|x-frame|x-content|referrer|permissions"
```
Then open every tab on the live site and check for console errors (the CSP only applies on Vercel). `npx vercel --yes` makes a preview deployment, but previews are behind Vercel login.

Headers are generated, not hand-edited: `node scripts/security-headers.mjs --write` rewrites `vercel.json`. Details in [SECURITY.md](../SECURITY.md).

## 3. GitHub push (token-safe)
The box has `GITHUB_TOKEN` in the environment. Push without saving or printing it:
```bash
git add -A && git commit -m "…"
git -c http.extraheader="Authorization: Basic $(printf 'x-access-token:%s' "$GITHUB_TOKEN" | base64 -w0)" push origin main
```
The token can't write `.github/workflows/`; workflow files are kept in `store/ci/` and added through the GitHub web editor.

## 4. Android build
```bash
export PATH=/home/box/node22/bin:/home/box/jdk21/bin:$PATH JAVA_HOME=/home/box/jdk21 ANDROID_HOME=/home/box/android-sdk
VITE_POSTHOG_KEY="$POSTHOG_KEY" npm run build && npx cap sync android   # analytics key baked in (1.0.6+); never print it
cd android && ./gradlew assembleRelease bundleRelease
```
Outputs: `android/app/build/outputs/apk/release/app-release.apk` and `.../bundle/release/app-release.aab`.

**Signing.** `android/app/build.gradle` reads the signing properties file from `$SOFTFLOW_SIGNING_PROPS`, defaulting to `/home/box/secrets/softflow-signing.properties` (key alias `upload`). If it's missing, the release build is unsigned.

Gradle signs the APK with v2 + v3 only (minSdk 24). To also add **v1** (some older sideload installers want it), zipalign and re-sign with `apksigner`, passing the passwords through short-lived files that you delete straight away:
```bash
BT=$(ls -d $ANDROID_HOME/build-tools/* | tail -1); O=android/app/build/outputs/apk/release
umask 077; P=/home/box/secrets/.ks-$RANDOM
grep -i storePassword /home/box/secrets/softflow-signing.properties | cut -d= -f2- > $P.s
grep -i keyPassword   /home/box/secrets/softflow-signing.properties | cut -d= -f2- > $P.k
$BT/zipalign -f -p 4 $O/app-release.apk $O/aligned.apk
$BT/apksigner sign --ks /home/box/secrets/softflow-upload.jks --ks-key-alias upload \
  --ks-pass file:$P.s --key-pass file:$P.k --min-sdk-version 21 \
  --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
  --out $O/signed.apk $O/aligned.apk
rm -f $P.s $P.k
$BT/apksigner verify -v --min-sdk-version 21 $O/signed.apk   # v1, v2, v3: true
```
Copy the results to `/workspace/softflow-builds/softflow-<version>.apk` and `.aab`. Upload the **AAB** to Google Play; the APK is for sideloading.

**R8.** Release builds shrink code and resources. If a plugin stops working in a release build, add a keep rule in `android/app/proguard-rules.pro`. Smoke-test each release on a phone: launch, log a period, toggle a reminder, share, back up.

Store submission steps (listing, Data safety, closed testing with 12 testers for 14 days): `store/README_STORES.md`.

## 5. Download site
Separate Vercel project in `/workspace/sf-dl` → https://softflow-download.vercel.app.
```bash
cp android/app/build/outputs/apk/release/signed.apk /workspace/sf-dl/softflow.apk
# edit /workspace/sf-dl/index.html: "Version x.y.z" and the size in MB
cd /workspace/sf-dl && npx vercel --prod --yes
curl -sI https://softflow-download.vercel.app/softflow.apk | grep -iE "content-length|content-type"
```
It has its own strict headers in `/workspace/sf-dl/vercel.json`.

## 6. iOS (no Mac needed)
Both paths build on a cloud Mac and upload to TestFlight. The bundle id is `app.softflow.cycle`. They need an Apple Developer account and an App Store Connect API key (.p8).

- **Codemagic** (`codemagic.yaml`, workflow `ios-release`): in Codemagic add an App Store Connect integration named `softflow_asc`, connect the repo and start the workflow. It runs `npm ci`, `npm run build`, `npx cap sync ios`, sets the build number and submits to TestFlight.
- **GitHub Actions** (`store/ci/ios.yml`, manual `workflow_dispatch` on `macos-15`): copy the file to `.github/workflows/ios.yml` in the GitHub web editor, add the repository secrets `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8_BASE64` and `APPLE_TEAM_ID`, then run "iOS TestFlight" from the Actions tab.

With a Mac: `npx cap open ios`, then archive in Xcode (see `store/README_STORES.md` §3).

## 7. Finish
Commit, push (step 3), and note the version, the header check and test results in the release notes.

## 1.0.7 (versionCode 8), Oct 22, 2026
- Daily check-ins for everyone: three notes a day (08:00, 13:30, 19:30 local), phase-matched, deep-linked, on by default (explicit "off" kept). Per-slot on/off and times in Profile.
- Inexact scheduling (`isExactNotification: false`): never opens "Alarms & reminders"; 30 days ahead, rescheduled on open/resume/changes.
- APK SHA-256 613ef1b08a5332b4987c4ca7a5539dd7771ab799de328920c4620da773cca594 (v1+v2+v3, cert d9c4fbc2…0de421).
