# Security at Softflow

Softflow has no accounts and no server of its own. Everything a user logs stays on her device; the only thing that can leave it is optional, anonymous usage counts (see below), so the main risks are the code we ship to it and how that code is delivered.

## Data
- Cycle logs, settings and the optional profile photo live only in the app's local storage (the browser, or the iOS/Android WebView). None of it is sent anywhere.
- **Anonymous usage analytics (optional, `src/analytics.js`, details in `docs/ANALYTICS.md`):** PostHog EU cloud (`eu.i.posthog.com`, or `VITE_POSTHOG_HOST`). Off entirely unless `VITE_POSTHOG_KEY` is set at build time, and only sent while the user's "Share anonymous usage" switch is on (off by default in EU/EEA/UK time zones, on elsewhere with a clear note; changeable in onboarding and Profile). Random ID in localStorage, no cookies, no autocapture, no session recording, no heatmaps, no surveys, no external PostHog scripts, no person profiles, GeoIP disabled, IP/URL/referrer/title properties stripped before sending. Events and their properties are allow-listed (`EVENTS`) and values must be short ids (`/^[a-z0-9_.-]{1,40}$/`, no dates), so names, photos, dates, symptoms and notes cannot be sent; `tests/analytics.test.mjs` checks this. Turning the switch off stops sending and clears the PostHog ID.
- The other network requests are for photos (images.unsplash.com, images.pexels.com), fonts (Google Fonts) and book covers (covers.openlibrary.org, which redirects to archive.org).
- Backups are files the user saves herself. A restore accepts only a Softflow JSON backup under 5 MB. Keys must look like `sf-…`, values are size-capped, damaged JSON is dropped, cycle entries are repaired (missing lists filled in, entries without valid dates removed), and the photo must be a small inline JPEG/PNG/WebP.
- Profile photos must be an image type under 20 MB. They are cropped and **re-encoded** to a fresh ≤320 px JPEG, which also strips metadata such as GPS.
- Android: `allowBackup="false"` plus data-extraction rules, so health data is not copied to cloud backups or device transfers.
- At-rest encryption: not enabled (see "Known limitations").

## Web delivery (Vercel)
Headers are set in `vercel.json` for every path. `scripts/security-headers.mjs` generates them and `npm run build` fails if they go stale:
- **Content-Security-Policy:** `default-src 'self'`. Scripts are limited to our own files plus the two inline boot scripts, allowed by their exact SHA-256 hash. Images, fonts and connections are limited to the CDNs above, plus the analytics host in `connect-src`. `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`.
  - `style-src 'unsafe-inline'` is needed because React and framer-motion set inline style attributes.
- **HSTS:** two years, includeSubDomains, preload.
- **Also set:**
  - X-Content-Type-Options: nosniff
  - X-Frame-Options: DENY
  - Referrer-Policy: strict-origin-when-cross-origin
  - Permissions-Policy: camera for this site only, everything else off
  - COOP and CORP: same-origin
- **The only HTML injection** is the locally generated QR-code SVG, and it is sanitized with DOMPurify (SVG profile). Book text is rendered as plain React text from validated JSON.

## Native apps
- **Bundled:** the web app ships inside the app; no remote code is loaded.
- **Android:**
  - Cleartext traffic is off (`network_security_config.xml`) and mixed content is blocked.
  - Release builds use R8 shrinking and obfuscation, with the Capacitor bridge and plugins kept.
  - WebView debugging is off in release.
- **iOS:**
  - App Transport Security is on, with no exceptions.
  - The privacy manifest declares no tracking and no collected data (iOS builds don't include the PostHog key yet). Before adding it, declare Product Interaction, not linked, not tracking, analytics.
- **Android 1.0.6+** bakes `VITE_POSTHOG_KEY` into the bundled web app, so the optional anonymous analytics above also run there (`platform=android`). No CSP applies inside the WebView (the bundled app loads no remote code); the network config allows HTTPS only. Play Data safety: App interactions + Device or other IDs, collected, optional, analytics (`store/privacy-answers.md`).
- **Signing:** the upload keystore and its password are kept outside the repository (`/home/box/secrets`) and are never committed.

## Dependencies & secrets
- `npm audit --omit=dev` reports 0 vulnerabilities in shipped code.
- Remaining advisories are build-time only:
  - `braces` (no fix released)
  - `postcss-selector-parser`, both through Tailwind CSS 3
- **Secrets:** the git history and the built bundle were scanned for tokens and keys (GitHub, AWS, Google, Slack, Stripe, Vercel, private keys, JWTs, the keystore password); none were found.

## Known limitations
- Local data is not encrypted at rest. The app reads storage synchronously in many places, so adding encryption plus a passcode lock needs an async storage layer. It is planned as an opt-in setting, so a forgotten passcode can never silently lock someone out of her data.
- Anyone with an unlocked phone can open the app. Use the phone's own lock screen.

## Reporting a vulnerability
Please email the support address listed at https://softflow-olive.vercel.app/support with the subject "Security". Don't include personal health data. We aim to reply within 3 working days.
